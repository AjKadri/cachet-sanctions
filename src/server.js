import { createApp } from "./app.js";
import { buildIndex } from "./match.js";
import { SOURCES, loadAll, refreshAll } from "./store.js";

const dir = process.env.DATA_DIR || "data";
const port = Number(process.env.PORT || 3000);
const every = Number(process.env.REFRESH_HOURS || 24) * 3_600_000;

async function alert(source, error) {
  const message = `sanctions-miner: list ${source.key} failed: ${error.message}`;
  console.error(message);
  if (!process.env.ALERT_WEBHOOK_URL) return;
  await fetch(process.env.ALERT_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: message }) }).catch(() => console.error("alert could not be delivered"));
}

const state = { lists: await loadAll(dir, (s, e) => console.error(`${s.key}: no usable copy on disk (${e.code ?? e.message})`)) };
state.index = buildIndex(state.lists);

async function refresh() {
  const lists = await refreshAll(dir, state.lists, alert);
  const index = buildIndex(lists);
  Object.assign(state, { lists, index });
  console.log(`lists refreshed: ${lists.size}/${SOURCES.length}`);
}

createApp(state).listen(port, () => console.log(`listening on ${port} with ${state.lists.size}/${SOURCES.length} lists`));

// Refresh at once if anything is missing or older than the interval, then on a timer.
const outdated = state.lists.size < SOURCES.length || [...state.lists.values()].some((l) => Date.now() - Date.parse(l.fetchedAt) > every);
if (outdated) await refresh();
setInterval(() => refresh().catch((e) => console.error(`refresh failed: ${e.message}`)), every);
