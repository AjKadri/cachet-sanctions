// Asks all 50 questions of one HTTP screening endpoint and saves every answer.
// This is a DIRECT run against the server, not through Telegraph: no payment, receipt or routing.
//   node bench/run.mjs [url] [outfile]
import { readFileSync, writeFileSync } from "node:fs";

const url = process.argv[2] ?? "https://sanctions.ajkadri.dev/screen";
const out = process.argv[3] ?? "bench/results/cachet-direct.json";
const { questions } = JSON.parse(readFileSync(new URL("./questions.json", import.meta.url), "utf8"));

const answers = [];
for (const q of questions) {
  const started = performance.now();
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: q.query }) });
  const answer = await res.json();
  answers.push({ n: q.n, query: q.query, time: new Date().toISOString(), status: res.status, ms: Math.round(performance.now() - started), answer });
}
writeFileSync(out, JSON.stringify({ route: "direct", endpoint: url, run: new Date().toISOString(), answers }, null, 1) + "\n");
console.log(`${answers.length} answers saved to ${out}`);
