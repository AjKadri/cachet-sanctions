// The 50 questions as PAID requests through Telegraph, saving every response and receipt.
//   node --env-file=<file with PRIVATE_KEY> bench/telegraph.mjs <cachet|rival-a|ranked>
// rival-a is another Miner asked by ID: set RIVAL_MINER_ID. Answers from other Miners are saved to
// bench/private/ (not in git); bench/publish.py writes the anonymous copies.
//   node bench/telegraph.mjs plan            (prints the cost and escrow needed; sends nothing)
// Test USDC from escrow, per anjoman.ai/docs/using/escrow-inference. The key is never printed.
// The cap below covers all three runs together and is checked against what is already saved.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

const NODE = "https://devnode.telegraphprotocol.com";
const INTENT = "SANCTIONS_SCREENING_MATCH_GENERAL";
const CAP = 2_500_000; // uUSDC, all runs together
const RUNS = {
  cachet: { miner: 804211, max: 10_000 },
  "rival-a": { miner: Number(process.env.RIVAL_MINER_ID) || null, max: 10_000 },
  ranked: { max: 30_000 }, // a ranked ask may pay a fallback Miner as well as the one served
};
const file = (run) => new URL(`./${run === "cachet" ? "results" : "private"}/telegraph-${run}.json`, import.meta.url);
mkdirSync(new URL("./private/", import.meta.url), { recursive: true });
const load = (run) => (existsSync(file(run)) ? JSON.parse(readFileSync(file(run), "utf8")) : { route: "telegraph", target: run, answers: [] });
const { questions } = JSON.parse(readFileSync(new URL("./questions.json", import.meta.url), "utf8"));

// What a saved record has cost, or may have: a payment sent with no reply counts in full.
const spent = () => Object.keys(RUNS).flatMap((r) => load(r).answers).reduce((t, a) => t + (a.charged_uusdc ?? 0), 0);

const mode = process.argv[2];
if (mode === "plan") {
  const worst = Object.values(RUNS).reduce((t, r) => t + r.max * questions.length, 0);
  console.log(`worst case ${worst / 1e6} test USDC for ${questions.length * 3} requests; cap ${CAP / 1e6}; saved spend ${spent() / 1e6}`);
  process.exit(0);
}
const run = RUNS[mode];
if (!run) throw new Error("usage: telegraph.mjs <cachet|rival-a|ranked|plan>");
if (mode === "rival-a" && !run.miner) throw new Error("set RIVAL_MINER_ID");

const { privateKeyToAccount } = await import("viem/accounts");
let key = process.env.PRIVATE_KEY;
if (!key) throw new Error("PRIVATE_KEY is not set");
const account = privateKeyToAccount(key.startsWith("0x") ? key : `0x${key}`);
const from = account.address.toLowerCase();
const available = async () => Number((await (await fetch(`${NODE}/v1/ledger/account/${from}`)).json()).available);

async function ask(q) {
  const url = run.miner ? `${NODE}/engine/v1/ask/${run.miner}` : `${NODE}/engine/v1/ask`;
  const request = { intent: INTENT, params: { name: q.query }, ...(run.miner ? {} : { max_budget_usdc: run.max }) };
  const body = JSON.stringify(request);
  const headers = { "Content-Type": "application/json" };
  const record = { n: q.n, query: q.query, time: new Date().toISOString(), request, charged_uusdc: 0 };
  const challenge = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(60_000) });
  const terms = await challenge.json().catch(() => ({}));
  if (challenge.status !== 402) return { ...record, status: challenge.status, answer: terms };
  const escrow = (terms.accepts ?? terms.paymentRequirements ?? []).find((a) => a.scheme === "escrow");
  const value = Number(escrow?.extra.message.match(/Amount:\s*(\d+)\s*uUSDC/)?.[1]);
  if (!value || value > run.max) throw new Error(`unexpected price ${value}`);
  if (spent() + value > CAP) throw new Error("SPEND CAP reached");
  const now = Math.floor(Date.now() / 1000);
  const authorization = { from, to: escrow.payTo, value: String(value), validAfter: String(now - 5), validBefore: String(now + 100), nonce: randomUUID() };
  const message = escrow.extra.message.replace("{from}", from).replace("{nonce}", authorization.nonce)
    .replace("{validAfter}", authorization.validAfter).replace("{validBefore}", authorization.validBefore);
  const payment = Buffer.from(JSON.stringify({ x402Version: 2, scheme: "escrow", network: escrow.network, payload: { signature: await account.signMessage({ message }), authorization } })).toString("base64");
  const started = Date.now();
  try {
    const res = await fetch(url, { method: "POST", headers: { ...headers, "X-PAYMENT": payment }, body, signal: AbortSignal.timeout(120_000) });
    const text = await res.text();
    record.status = res.status;
    record.ms = Date.now() - started;
    try { record.answer = JSON.parse(text); } catch { record.answer = text; }
    const receipt = res.headers.get("X-PAYMENT-RESPONSE");
    if (receipt) record.receipt = JSON.parse(Buffer.from(receipt, "base64").toString());
    if (res.status === 200 || receipt) {
      const total = Number(record.answer?.cost_usd_total ?? record.answer?.cost_usd);
      record.charged_uusdc = total ? Math.round(total * 1e6) : value;
    }
  } catch (error) {
    record.error = String(error.message ?? error);
    record.ms = Date.now() - started;
    record.charged_uusdc = value;
  }
  return record;
}

const saved = load(mode);
const done = new Set(saved.answers.filter((a) => a.charged_uusdc > 0).map((a) => a.n)); // never pay twice
const todo = questions.filter((q) => !done.has(q.n));
const need = todo.length * run.max;
const before = await available();
console.log(`${mode}: ${todo.length} to send, up to ${need / 1e6}; escrow ${before / 1e6}; spent so far ${spent() / 1e6}`);
if (before < need) throw new Error("not enough escrow for this run");

for (const q of todo) {
  const record = await ask(q);
  saved.answers = [...saved.answers.filter((a) => a.n !== q.n), record].sort((a, b) => a.n - b.n);
  saved.run = record.time;
  writeFileSync(file(mode), JSON.stringify(saved, null, 1) + "\n");
  const a = record.answer ?? {};
  console.log(`#${q.n} ${record.status ?? "ERR"} ${record.ms ?? "-"}ms miner=${a.miner_id ?? "-"} rank=${a.served_rank ?? "-"} matched=${a.result?.matched} ${record.error ?? ""} spent=${spent() / 1e6}`);
  if (record.status === 402) break;
}
console.log(`escrow after ${(await available()) / 1e6}`);
