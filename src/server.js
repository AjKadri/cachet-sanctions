// cachet-sanctions service. A small primary process keeps one serving worker and refreshes the lists
// daily: download in a child process, load the new copy in a second worker, then retire the old one,
// so requests never pause.
import cluster from "node:cluster";
import { fork } from "node:child_process";
import { createApp } from "./app.js";
import { buildIndex } from "./match.js";
import { requestLogger } from "./requestlog.js";
import { SOURCES, isOutdated, loadAll } from "./store.js";

const dir = process.env.DATA_DIR || "data";
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
const HOUR = 3_600_000;
const every = Number(process.env.REFRESH_HOURS || 24) * HOUR;
const RETIRE_AFTER_MS = 10_000;

async function serve() {
  const lists = await loadAll(dir, (s, e) => console.error(`${s.key}: no usable copy on disk (${e.code ?? e.message})`));
  const logRequest = requestLogger(process.env.REQUEST_LOG || "logs/requests.jsonl");
  const server = createApp({ lists, index: buildIndex(lists) }, { logRequest }).listen(port, host, () => process.send({ lists: lists.size }));
  server.keepAliveTimeout = 65_000;
}

function supervise() {
  let current = null;
  let loading = null;
  let stopping = false;

  // Starts a worker on the lists now on disk and swaps it in once it is listening.
  const replace = () =>
    (loading ??= new Promise((resolve) => {
      const next = cluster.fork();
      const done = () => {
        loading = null;
        resolve();
      };
      next.once("message", ({ lists }) => {
        const old = current;
        if (old && lists < old.lists) {
          console.error(`new copy has ${lists}/${SOURCES.length} lists; keeping the old one`);
          next.kill();
          return done();
        }
        next.lists = lists;
        current = next;
        console.log(`serving on ${host}:${port} with ${lists}/${SOURCES.length} lists (pid ${next.process.pid})`);
        if (old) {
          old.disconnect();
          setTimeout(() => old.kill(), RETIRE_AFTER_MS).unref();
        }
        done();
      });
      next.once("exit", done);
    }));

  cluster.on("exit", (worker, code) => {
    if (worker !== current || stopping) return;
    console.error(`serving worker exited (${code}); restarting`);
    current = null;
    setTimeout(replace, 1000);
  });

  const refresh = () =>
    new Promise((resolve) => {
      fork(new URL("./refresh.js", import.meta.url), { stdio: "inherit" }).once("exit", resolve);
    }).then(replace);

  // Checked hourly, so a restart cannot push the next refresh a day out. The hour of margin stops a
  // list fetched just under `every` ago from waiting another full check.
  const check = async () => {
    if (await isOutdated(dir, every - HOUR)) await refresh();
  };

  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.once(signal, () => {
      stopping = true;
      cluster.disconnect(() => process.exit(0));
      setTimeout(() => process.exit(0), RETIRE_AFTER_MS).unref();
    });
  }

  replace()
    .then(check)
    .then(() => setInterval(() => check().catch((e) => console.error(`refresh failed: ${e.message}`)), HOUR));
}

if (cluster.isPrimary) supervise();
else await serve();
