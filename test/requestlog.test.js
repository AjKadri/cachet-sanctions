import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { requestLogger } from "../src/requestlog.js";

test("request log keeps the signal hash and verdict, never the screened name", async () => {
  const file = path.join(await mkdtemp(path.join(os.tmpdir(), "reqlog-")), "logs", "requests.jsonl");
  const hash = `0x${"ab".repeat(32)}`;
  const headers = { "x-signal-hash": hash, "x-forwarded-for": "1.2.3.4, 5.6.7.8", "user-agent": "t" };
  const req = { method: "POST", headers, body: { name: "Secret Person" }, socket: {}, get: (k) => headers[k] };
  requestLogger(file)(req, { matched: true, match_score: 1, name: "Secret Person" }, 200);
  await sleep(100);
  const text = await readFile(file, "utf8");
  const entry = JSON.parse(text);
  assert.equal(entry.signal_hash, hash);
  assert.equal(entry.matched, true);
  assert.equal(entry.ip, "5.6.7.8");
  assert.ok(!text.includes("Secret Person"));
});
