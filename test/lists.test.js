// Parsers must fail loudly, and a failed download must keep the last good copy.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { SOURCES, parseList, download, refreshAll } from "../src/store.js";

const meta = { fetchedAt: "2026-11-26T00:00:00Z" };

test("a changed or empty format throws instead of loading zero entries", () => {
  for (const source of SOURCES) {
    for (const text of ["", "<html>maintenance</html>", "a,b\n1,2\n"]) {
      assert.throws(() => parseList(source, text, meta), `${source.key} accepted ${JSON.stringify(text)}`);
    }
  }
});

test("a failed refresh keeps the previous copy, marks it stale and reports it", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "miner-"));
  await writeFile(path.join(dir, "ofac.raw"), "last good copy");
  t.mock.method(globalThis, "fetch", async () => new Response("<html>oops</html>", { status: 200 }));
  await assert.rejects(download(SOURCES[0], dir));
  assert.equal(await readFile(path.join(dir, "ofac.raw"), "utf8"), "last good copy");

  await writeFile(path.join(dir, "ofac.meta.json"), JSON.stringify(meta));
  const previous = new Map([["ofac", { key: "ofac", label: "OFAC SDN", listDate: "2026-11-23", entries: [] }]]);
  const errors = [];
  const lists = await refreshAll(dir, previous, (source) => errors.push(source.key));
  assert.equal(lists.get("ofac").stale, true);
  assert.equal(errors.length, SOURCES.length);
  assert.equal(JSON.parse(await readFile(path.join(dir, "ofac.meta.json"), "utf8")).stale, true);
});
