import assert from "node:assert/strict";
import { test } from "node:test";
import { buildIndex, screenName } from "../src/match.js";

// As the EU file publishes it: whole names only, no first, middle or last name fields.
const person = (entryId, name) => ({ entryId, entityType: "individual", primary: name, given: "", surname: "", aliases: [], wallets: [] });
const index = buildIndex(new Map([["eu", { key: "eu", entries: [person("1", "Vladimir Vladimirovich PUTIN"), person("2", "Ahmed Hassan MOHAMED")] }]]));

test("first name and surname find a whole-name-only entry with a patronymic", () => {
  const [hit] = screenName(index, "Vladimir Putin");
  assert.equal(hit?.entry.entryId, "1");
  assert.equal(hit.score, 0.93);
});

test("other three-word names are not shortened", () => {
  assert.equal(screenName(index, "Ahmed Mohamed").length, 0);
});
