// Sends ONE paid screening request to Cachet (registration 6209) through Telegraph. Testnet only.
//   node --env-file=.env scripts/ask.mjs "Ramsan Kadyrow"
// .env needs PRIVATE_KEY of a testnet wallet with at least 0.01 test USDC in Telegraph escrow:
// https://anjoman.ai/docs/using/escrow-inference
// It signs at most one payment of 0.01 and never retries. The key is never printed.
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { privateKeyToAccount } from "viem/accounts";

const NODE = "https://devnode.telegraphprotocol.com";
const MAX_UUSDC = 10_000;
const [name, outFile] = process.argv.slice(2);
const key = process.env.PRIVATE_KEY;
if (!name || !key) throw new Error('usage: node --env-file=.env scripts/ask.mjs "name or wallet" [save-response.json]');

const account = privateKeyToAccount(key.startsWith("0x") ? key : `0x${key}`);
const from = account.address.toLowerCase();
const url = `${NODE}/engine/v1/ask/6209`;
const headers = { "Content-Type": "application/json" };
const body = JSON.stringify({ intent: "SANCTIONS_SCREENING_MATCH_GENERAL", params: { name } });

// The first call is unpaid: the node answers 402 with the terms to sign.
const challenge = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(60_000) });
const terms = await challenge.json();
if (challenge.status !== 402) throw new Error(`expected a 402 payment request, got HTTP ${challenge.status}`);
const escrow = (terms.accepts ?? terms.paymentRequirements).find((a) => a.scheme === "escrow");
const value = Number(escrow?.extra.message.match(/Amount:\s*(\d+)\s*uUSDC/)?.[1]);
if (!value || value > MAX_UUSDC) throw new Error(`not paying: unexpected price ${value}`);

const now = Math.floor(Date.now() / 1000);
const authorization = { from, to: escrow.payTo, value: String(value), validAfter: String(now - 5), validBefore: String(now + 100), nonce: randomUUID() };
const message = escrow.extra.message.replace("{from}", from).replace("{nonce}", authorization.nonce)
  .replace("{validAfter}", authorization.validAfter).replace("{validBefore}", authorization.validBefore);
const payment = Buffer.from(JSON.stringify({ x402Version: 2, scheme: "escrow", network: escrow.network, payload: { signature: await account.signMessage({ message }), authorization } })).toString("base64");

const res = await fetch(url, { method: "POST", headers: { ...headers, "X-PAYMENT": payment }, body, signal: AbortSignal.timeout(120_000) });
const receipt = res.headers.get("X-PAYMENT-RESPONSE");
const out = { status: res.status, time: new Date().toISOString(), answer: await res.json(), receipt: receipt && JSON.parse(Buffer.from(receipt, "base64").toString()) };
if (outFile) writeFileSync(outFile, `${JSON.stringify(out, null, 1)}\n`);
console.log(JSON.stringify(out, null, 1));
if (out.answer.signal_hash) console.log(`\nsignal: ${NODE}/engine/v1/signal/${out.answer.signal_hash}`);
console.log("field_status:", out.answer.field_status ?? "none");
