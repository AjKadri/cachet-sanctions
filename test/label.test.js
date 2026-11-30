import assert from "node:assert/strict";
import { test } from "node:test";
import { screen } from "../src/answer.js";
import { buildIndex } from "../src/match.js";

const entry = (entryId, primary) => ({ entryId, primary, aliases: [], wallets: [], programmes: ["P"], url: "https://example.test/" + entryId });
const lists = new Map([["ofac", { key: "ofac", label: "OFAC SDN", listDate: "2026-11-23", entries: [entry("1", "BANK ROSSIYA"), entry("2", "ROSSITA BANK")] }]]);

test("only fuzzy matches are labelled as similar spelling", () => {
  const { matches, matched } = screen({ lists, index: buildIndex(lists) }, "Bank Rossiya");
  assert.equal(matched, true);
  assert.equal(matches.length, 2);
  assert.ok(matches[0].endsWith("https://example.test/1"));
  assert.match(matches[1], /^ROSSITA BANK \| .* \| similar spelling \(score 0\.92\)$/);
});
