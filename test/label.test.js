import assert from "node:assert/strict";
import { test } from "node:test";
import { screen } from "../src/answer.js";
import { matchItem } from "../src/page.js";
import { buildIndex } from "../src/match.js";

const entry = (entryId, primary) => ({ entryId, primary, aliases: [], wallets: [], programmes: ["P"], url: "https://example.test/" + entryId });
const lists = new Map([["ofac", { key: "ofac", label: "OFAC SDN", listDate: "2026-11-23", entries: [entry("1", "BANK ROSSIYA"), entry("2", "ROSSITA BANK")] }]]);

test("only fuzzy matches are labelled as similar spelling", () => {
  const { matches, matched } = screen({ lists, index: buildIndex(lists) }, "Bank Rossiya");
  assert.equal(matched, true);
  assert.equal(matches.length, 2);
  assert.ok(matches[0].endsWith("https://example.test/1"));
  assert.match(matches[1], /^ROSSITA BANK \| .* \| similar spelling \(score 0\.92\) \| https:\/\/example\.test\/2$/);
  // The judge page takes the last part as the link, labelled or not.
  assert.ok(matchItem(matches[1]).includes('<a href="https://example.test/2" rel="noopener noreferrer">Official source</a>'));
});

test("match_score is rounded to two decimals", () => {
  const { match_score } = screen({ lists, index: buildIndex(lists) }, "Rossiya Bamk");
  assert.ok(match_score > 0 && match_score === Number(match_score.toFixed(2)), String(match_score));
});
