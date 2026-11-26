// One-off download of all lists: `npm run refresh`.
import { SOURCES, refreshAll } from "./store.js";

const lists = await refreshAll(process.env.DATA_DIR || "data", new Map(), (s, e) => console.error(`FAILED ${s.key}: ${e.message}`));
for (const l of lists.values()) {
  console.log(`${l.key.padEnd(5)} ${String(l.entries.length).padStart(6)} entries  list date ${l.listDate}  wallets ${l.entries.reduce((n, e) => n + e.wallets.length, 0)}`);
}
if (lists.size < SOURCES.length) process.exitCode = 1;
