import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { SOURCES, isOutdated } from "../src/store.js";

test("lists count as outdated when missing or older than the allowed age", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "lists-"));
  const hour = 3_600_000;
  const now = Date.parse("2026-12-01T00:00:00Z");
  assert.equal(await isOutdated(dir, 23 * hour, now), true); // nothing on disk
  const fetched = (hoursAgo) => JSON.stringify({ fetchedAt: new Date(now - hoursAgo * hour).toISOString() });
  for (const s of SOURCES) await writeFile(path.join(dir, `${s.key}.meta.json`), fetched(22));
  assert.equal(await isOutdated(dir, 23 * hour, now), false);
  await writeFile(path.join(dir, "uk.meta.json"), fetched(23.5));
  assert.equal(await isOutdated(dir, 23 * hour, now), true);
});
