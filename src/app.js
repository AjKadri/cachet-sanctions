import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import { screen } from "./answer.js";
import { renderLanding, renderPage } from "./page.js";
import { SOURCES } from "./store.js";

// The registered config. Telegraph records the SHA-256 of these bytes, so they must be served unchanged.
const MINER_YAML = readFileSync(new URL("../deploy/miner.yaml", import.meta.url));

// `state` is replaced in place on refresh: { lists: Map, index }.
export function createApp(state, { logRequest = () => {} } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "32kb" }));

  const handle = (req, res) => {
    // A "clear" answer is only safe when every list is loaded.
    if (state.lists.size < SOURCES.length) {
      logRequest(req, null, 503);
      return res.status(503).json({ error: "lists not fully loaded; screening unavailable" });
    }
    const input = req.body?.name ?? req.query.name;
    const answer = screen(state, typeof input === "string" ? input : "");
    const status = answer.matched === null ? 400 : 200;
    logRequest(req, answer, status);
    res.status(status).json(answer);
  };
  app.get("/screen", handle);
  app.post("/screen", handle);

  app.get("/miner.yaml", (_req, res) => res.type("text/yaml").send(MINER_YAML));

  // The landing page, the judge page at /app, static files and the published benchmark. No paid calls.
  const file = (relative) => fileURLToPath(new URL(relative, import.meta.url));
  const csp = (res) => res.set("Content-Security-Policy", "default-src 'self'; base-uri 'none'; frame-ancestors 'none'");
  app.get(["/", "/index.html"], (_req, res) => csp(res).type("html").send(renderLanding(state.lists)));
  app.get("/app", (_req, res) => csp(res).type("html").send(renderPage(state.lists)));
  app.use(express.static(file("../public"), { setHeaders: csp }));
  app.get("/benchmark.md", (_req, res) => res.type("text/plain; charset=utf-8").sendFile(file("../bench/RESULTS.md")));
  app.get("/questions.json", (_req, res) => res.sendFile(file("../bench/questions.json")));

  app.get("/health", (_req, res) => {
    const lists = [...state.lists.values()].map((l) => ({ list: l.label, listDate: l.listDate, fetchedAt: l.fetchedAt, entries: l.entries.length, stale: !!l.stale }));
    const ok = state.lists.size === SOURCES.length && lists.every((l) => !l.stale);
    res.status(state.lists.size === SOURCES.length ? 200 : 503).json({ ok, lists });
  });

  app.use((err, _req, res, _next) => {
    res.status(err.status && err.status < 500 ? err.status : 500).json({ error: err.type === "entity.parse.failed" ? "request body is not valid JSON" : "request could not be processed" });
  });
  return app;
}
