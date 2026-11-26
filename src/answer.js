// Builds the answer. The first five keys are the live Intent response fields
// (schema/SANCTIONS_SCREENING_MATCH_GENERAL.json). `reason` is declared to Telegraph as the
// YAML reason_field; `lists_checked` is supplementary.
import { screenName, screenWallet, looksLikeWallet } from "./match.js";

export const MAX_INPUT = 300;
const MAX_MATCHES = 10;
const WALLET_IN_TEXT = /0x[0-9a-fA-F]{40}|bc1[0-9a-z]{25,87}|\bT[1-9A-HJ-NP-Za-km-z]{33}\b/g;

const listName = (hit) => hit.entry.sublist ?? hit.list.label;
const dated = (list) => `${list.label} (${list.listDate}${list.stale ? ", refresh failed, last good copy" : ""})`;

function describe(hit) {
  return [
    hit.listedName === hit.entry.primary ? hit.entry.primary : `${hit.entry.primary} (listed alias: ${hit.listedName})`,
    `${listName(hit)} entry ${hit.entry.entryId}`,
    `matched on ${hit.matchedOn}`,
    `programme ${hit.entry.programmes.join(", ") || "not stated"}`,
    `list date ${hit.list.listDate}`,
    hit.entry.url,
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

  const hits = [...wallets.flatMap((w) => screenWallet(index, w)), ...(walletOnly ? [] : screenName(index, name))];
  const matched = hits.length > 0;
  const subject = walletOnly ? "wallet address" : "name";
  const cut = full.length > MAX_INPUT ? ` Input was longer than ${MAX_INPUT} characters; only the first ${MAX_INPUT} were screened as a name.` : "";

  let reason;
  if (matched) {
    const top = hits[0];
    reason = `Match: ${top.entry.primary} on ${listName(top)} (entry ${top.entry.entryId}), ${top.matchedOn}, list date ${top.list.listDate}.${hits.length > 1 ? ` ${hits.length} entries matched in total.` : ""} A name match needs an identity check.`;
  } else {
    reason = `No match: this ${subject} was not found on any of: ${scope}. This is a screening result, not legal clearance.`;
  }

  return {
    name,
    matched,
    matches: hits.slice(0, MAX_MATCHES).map(describe),
    lists: matched ? [...new Set(hits.map(listName))] : checked,
    match_score: matched ? hits[0].score : 0,
    reason: reason + cut,
    lists_checked: checked,
  };
}
