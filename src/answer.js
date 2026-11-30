// Builds the answer. The first five keys are the live Intent response fields
// (schema/SANCTIONS_SCREENING_MATCH_GENERAL.json). `reason` is declared to Telegraph as the
// YAML reason_field; `lists_checked` is supplementary.
import { screenName, screenWallet, looksLikeWallet } from "./match.js";
import { isCommonName, COMMON_NAME_SCORE } from "./common.js";

export const MAX_INPUT = 300;
// Few, short lines: Telegraph's parser model drops `matches` unless it copies every item word for word.
const MAX_MATCHES = 5;
const WALLET_IN_TEXT = /0x[0-9a-fA-F]{40}|bc1[0-9a-z]{25,87}|\bT[1-9A-HJ-NP-Za-km-z]{33}\b/g;

const listName = (hit) => hit.entry.sublist ?? hit.list.label;
const dated = (list) => `${list.label} (${list.listDate}${list.stale ? ", refresh failed, last good copy" : ""})`;

// Accents, double quotes and backslashes are the characters most likely to be copied wrongly.
const plain = (text) => text.normalize("NFKD").replace(/\p{M}/gu, "").replace(/[‘’]/g, "'").replace(/["“”\\]/g, "").replace(/\s+/g, " ").trim();
const latin = (text) => !/[^\p{Script=Latin}\p{Script=Common}\p{M}]/u.test(text);

// One match as one line: name, list and entry ID, programme, link. A fuzzy match also says so, with
// its score, so a near-spelling of another entity is not read as the same name.
function describe(hit) {
  const { primary, entryId, programmes, url } = hit.entry;
  const alias = hit.listedName !== primary && latin(hit.listedName) ? ` (listed alias: ${plain(hit.listedName)})` : "";
  return [
    `${plain(primary)}${alias}`,
    `${plain(listName(hit).split(" - ")[0])} entry ${entryId}`,
    `programme ${plain(programmes.join(", ")) || "not stated"}`,
    ...(hit.matchedOn.startsWith("fuzzy spelling") ? [`similar spelling (score ${hit.score.toFixed(2)})`] : []),
    url,
  ].join(" | ");
}

export function screen({ index, lists }, input) {
  const full = String(input ?? "").trim();
  const checked = [...lists.values()].map(dated);
  const scope = checked.join("; ");

  if (!full) {
    return { name: "", matched: null, matches: [], lists: [], match_score: 0, reason: "Not screened: no name or wallet address was given. Send it in the 'name' parameter.", lists_checked: [] };
  }

  const name = full.slice(0, MAX_INPUT);
  const wallets = [...new Set(full.match(WALLET_IN_TEXT) ?? [])];
  if (looksLikeWallet(name) && !wallets.includes(name)) wallets.push(name);
  const walletOnly = wallets.length === 1 && wallets[0] === name;

  // A very common name cannot score high on the name alone. Wallet matches are unaffected.
  const common = !walletOnly && isCommonName(name);
  const nameHits = walletOnly ? [] : screenName(index, name);
  const hits = [
    ...wallets.flatMap((w) => screenWallet(index, w)),
    ...(common ? nameHits.map((h) => ({ ...h, score: Math.min(h.score, COMMON_NAME_SCORE) })) : nameHits),
  ];
  const matched = hits.length > 0;
  const subject = walletOnly ? "wallet address" : "name";
  const cut = full.length > MAX_INPUT ? ` Input was longer than ${MAX_INPUT} characters; only the first ${MAX_INPUT} were screened as a name.` : "";

  let reason;
  if (matched) {
    const top = hits[0];
    reason = `Match: ${top.entry.primary} on ${listName(top)} (entry ${top.entry.entryId}), ${top.matchedOn}, list date ${top.list.listDate}.${hits.length > 1 ? ` ${hits.length} entries matched in total.` : ""} A name match needs an identity check.`;
    if (common && nameHits.length) reason += ` This is a very common name shared by many people, so the name match score is lowered to at most ${COMMON_NAME_SCORE}: confirm date of birth, nationality or an ID number before acting.`;
  } else {
    reason = `No match: this ${subject} was not found on any of: ${scope}. This is a screening result, not legal clearance.`;
  }

  return {
    name,
    matched,
    matches: hits.slice(0, MAX_MATCHES).map(describe),
    lists: matched ? [...new Set(hits.map((h) => `${listName(h)} (${h.list.listDate}${h.list.stale ? ", refresh failed, last good copy" : ""})`))] : checked,
    match_score: matched ? Number(hits[0].score.toFixed(2)) : 0,
    reason: reason + cut,
    lists_checked: checked,
  };
}
