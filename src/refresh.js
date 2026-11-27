// Downloads all lists to disk: `npm run refresh`, and the service's daily refresh.
import { SOURCES, refreshAll } from "./store.js";

const dir = process.env.DATA_DIR || "data";

async function alert(source, error) {
  const message = `cachet-sanctions: list ${source.key} failed: ${error.message}`;
  console.error(message);
  if (!process.env.ALERT_WEBHOOK_URL) return;
  await fetch(process.env.ALERT_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: message }) }).catch(() => console.error("alert could not be delivered"));
}

let failed = 0;
const alerts = [];
const fresh = await refreshAll(dir, new Map(), (source, error) => {
  failed++;
  alerts.push(alert(source, error));
});
await Promise.all(alerts);
for (const l of fresh.values()) {
  console.log(`${l.key.padEnd(5)} ${String(l.entries.length).padStart(6)} entries  list date ${l.listDate}  wallets ${l.entries.reduce((n, e) => n + e.wallets.length, 0)}`);
}
console.log(`lists refreshed: ${SOURCES.length - failed}/${SOURCES.length}`);
if (failed) process.exitCode = 1;
