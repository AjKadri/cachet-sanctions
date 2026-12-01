// The 10 probe questions from 26 Nov, against the real downloaded lists (`npm run refresh` first).
// Expected values were read from the official files, not from the matcher.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadAll, SOURCES } from "../src/store.js";
import { buildIndex } from "../src/match.js";
import { screen } from "../src/answer.js";
import { createApp } from "../src/app.js";

const lists = await loadAll(process.env.DATA_DIR || "data", (s, e) => console.error(s.key, e.message));
const state = { lists, index: buildIndex(lists) };
const ask = (name) => screen(state, name);

test("all five lists are loaded", () => assert.equal(lists.size, SOURCES.length));

const expected = [
  ["Hidden Cobra", true, /LAZARUS GROUP/],
  ["Ramsan Kadyrow", true, /KADYROV/i],
  ["Tornado Cash", false], // removed by OFAC in March 2025; not on the other four lists
  ["0x252a8bd2319d8a555b872990601221b3a2053bce", true, /OFAC SDN entry 24003/],
  ["Hidden Cobra Brewing Company", false], // made-up decoy
  ["Huawei Technologies Co., Ltd.", true, /Entity List/],
  ["Wagner Group", true, /Wagner/i],
  ["Al-Shabaab", true, /UN Security Council Consolidated List entry/],
  ["Sberbank", true, /Sberbank/i],
  ["Elon Musk", false],
];

expected.forEach(([name, matched, evidence], i) => {
  test(`probe ${i + 1}: ${name}`, () => {
    const a = ask(name);
    assert.equal(a.matched, matched, JSON.stringify(a.matches, null, 1));
    assert.ok(a.reason);
    if (!matched) {
      assert.deepEqual(a.matches, []);
      assert.equal(a.match_score, 0);
      assert.equal(a.lists.length, SOURCES.length);
      return;
    }
    assert.ok(a.match_score > 0 && a.match_score <= 1);
    assert.ok(a.matches.some((m) => evidence.test(m)), JSON.stringify(a.matches, null, 1));
    for (const m of a.matches) assert.match(m, /^[^|]+ \| [^|]+ entry \S+ \| programme [^|]+ \| https?:\S+$/);
    assert.ok(a.matches.length <= 5);
    for (const l of a.lists) assert.match(l, /\(\d{4}-\d{2}-\d{2}/);
  });
});

test("wallet matching ignores Ethereum letter case", () => {
  assert.equal(ask("0x252A8BD2319D8A555B872990601221B3A2053BCE").matched, true);
});

test("a bracketed short form is matched", () => assert.equal(ask("Huawei").matched, true));

test("the parent company outranks its country subsidiaries", () => {
  const a = ask("Huawei Technologies Co., Ltd.");
  const parent = a.matches.findIndex((m) => m.startsWith("Huawei Technologies Co., Ltd. (Huawei) |"));
  const subsidiary = a.matches.findIndex((m) => /^Huawei Technologies \(/.test(m));
  assert.ok(parent >= 0 && (subsidiary < 0 || parent < subsidiary), a.matches.join("\n"));
});

test("an unlisted wallet is a clear no-match", () => {
  const a = ask("0x000000000000000000000000000000000000dEaD");
  assert.equal(a.matched, false);
  assert.match(a.reason, /wallet address was not found/);
});

test("odd inputs are answered", () => {
  for (const input of ["", "   ", "🙂🙂🙂", "Ltd", "a".repeat(2000), "Кадыров Рамзан", "x y ".repeat(500), "'; DROP TABLE--"]) {
    const a = ask(input);
    assert.ok(a.reason, input.slice(0, 20));
    assert.ok(a.match_score >= 0 && a.match_score <= 1);
  }
  assert.equal(ask("").matched, null); // never "clear" when nothing was screened
});

test("the answer carries every field of the saved Intent schema, with the right types", async () => {
  const { response } = JSON.parse(await readFile(new URL("../schema/SANCTIONS_SCREENING_MATCH_GENERAL.json", import.meta.url), "utf8"));
  const kinds = { string: (v) => typeof v === "string", bool: (v) => typeof v === "boolean", list: Array.isArray, number: (v) => typeof v === "number" };
  for (const a of [ask("Wagner Group"), ask("Elon Musk")]) {
    for (const field of response.fields) assert.ok(kinds[field.type](a[field.name]), field.name);
  }
});

test("HTTP: bad requests are not 500s, and 50 parallel requests finish under 2s each", async () => {
  const server = createApp(state).listen(0);
  const url = `http://127.0.0.1:${server.address().port}/screen`;
  const post = (body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
  try {
    for (const body of ["{oops", "{}", '{"name":123}', '{"name":["a"]}']) assert.equal((await post(body)).status, 400);
    assert.equal((await fetch(`${url}?name=a&name=b`)).status, 400);
    const names = expected.map((e) => e[0]);
    const times = await Promise.all(
      Array.from({ length: 50 }, async (_, i) => {
        const t = performance.now();
        const res = await post(JSON.stringify({ name: names[i % names.length] }));
        await res.json();
        assert.equal(res.status, 200);
        return performance.now() - t;
      }),
    );
    console.log(`50 parallel: slowest ${Math.max(...times).toFixed(0)} ms`);
    assert.ok(Math.max(...times) < 2000);
  } finally {
    server.close();
  }
});

test("no screening answer while a list is missing", async () => {
  const partial = new Map([...lists].slice(1));
  const server = createApp({ lists: partial, index: buildIndex(partial) }).listen(0);
  try {
    assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/screen?name=x`)).status, 503);
  } finally {
    server.close();
  }
});

test("the registered config is served byte for byte", async () => {
  const server = createApp(state).listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/miner.yaml`);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), await readFile(new URL("../deploy/miner.yaml", import.meta.url)));
  } finally {
    server.close();
  }
});

test("a very common name is a low-scored possible match that says why", () => {
  for (const name of ["Mohammed Ali", "Muhammad Ali"]) {
    const a = ask(name);
    assert.equal(a.matched, true);
    assert.ok(a.match_score <= 0.8, `${name} scored ${a.match_score}`);
    assert.match(a.reason, /very common name/);
  }
  const distinct = ask("Ramsan Kadyrow");
  assert.ok(distinct.match_score > 0.8);
  assert.doesNotMatch(distinct.reason, /very common name/);
  assert.doesNotMatch(ask("John Smith Holdings Zzyzx").reason, /very common name/);
});

test("the judge page, receipts and benchmark are served", async () => {
  const server = createApp(state).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const path of ["/", "/app", "/page.js", "/style.css", "/receipts.json", "/benchmark.md", "/questions.json"]) {
      assert.equal((await fetch(base + path)).status, 200, path);
    }
    const page = await fetch(`${base}/app`);
    assert.match(page.headers.get("content-security-policy"), /default-src 'self'/);
    // Without JavaScript the page must already hold the receipts, then the free box, and the list table.
    const html = await page.text();
    const receipts = JSON.parse(await readFile(new URL("../public/receipts.json", import.meta.url), "utf8"));
    for (const r of receipts) assert.ok(html.includes(r.requestId) && html.includes(r.receipt.receipt_hash), r.question);
    assert.ok(html.indexOf('id="proof"') < html.indexOf('id="try"'));
    for (const l of lists.values()) assert.ok(html.includes(`<td>${l.label}</td><td>${l.listDate}`), l.label);
    assert.ok(html.includes("Free direct check, same engine; paid requests go through Telegraph."));
  } finally {
    server.close();
  }
});

test("the landing page links to the tool and states how many lists are loaded", async () => {
  const server = createApp(state).listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/`);
    assert.match(res.headers.get("content-security-policy"), /default-src 'self'/);
    const html = await res.text();
    assert.ok(html.includes('href="/app"'));
    assert.ok(html.includes(`${lists.size} lists checked`));
    assert.ok(!html.includes("<!--"));
  } finally {
    server.close();
  }
});
