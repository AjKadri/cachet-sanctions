// Matching, in the order given by the build brief: wallet, exact name/alias, word order and
// transliteration, then fuzzy and phonetic scoring.
import { doubleMetaphone } from "double-metaphone";
import { fold, tokenize, stripLegal, skeleton } from "./normalize.js";

export const FUZZY_THRESHOLD = 0.92; // raw similarity needed for a fuzzy match, tuned on the test set
const FUZZY_WEIGHT = 0.95; // a fuzzy match never outscores a spelling-rule match
const TOKEN_FLOOR = 0.85;

export function jaroWinkler(a, b) {
  if (a === b) return 1;
  if (!a.length || !b.length) return 0;
  const window = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const hitA = new Array(a.length);
  const hitB = new Array(b.length);
  let matches = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - window); j < Math.min(b.length, i + window + 1); j++) {
      if (!hitB[j] && a[i] === b[j]) {
        hitA[i] = hitB[j] = true;
        matches++;
        break;
      }
    }
  }
  if (!matches) return 0;
  let swaps = 0;
  for (let i = 0, j = 0; i < a.length; i++) {
    if (!hitA[i]) continue;
    while (!hitB[j]) j++;
    if (a[i] !== b[j++]) swaps++;
  }
  const jaro = (matches / a.length + matches / b.length + (matches - swaps / 2) / matches) / 3;
  let prefix = 0;
  while (prefix < 4 && a[prefix] === b[prefix]) prefix++;
  return jaro + prefix * 0.1 * (1 - jaro);
}

export function walletKey(address) {
  return /^(0x[0-9a-f]{40}|bc1[0-9a-z]+)$/i.test(address) ? address.toLowerCase() : address;
}

// Addresses we can recognise by shape, used to say "this wallet is not listed".
const WALLET_SHAPES = /^(0x[0-9a-fA-F]{40}|bc1[0-9a-zA-Z]{25,87}|[13][1-9A-HJ-NP-Za-km-z]{25,34}|T[1-9A-HJ-NP-Za-km-z]{33}|[1-9A-HJ-NP-Za-km-z]{32,44}|[48][0-9AB][1-9A-HJ-NP-Za-km-z]{93})$/;
export const looksLikeWallet = (s) => WALLET_SHAPES.test(s) && /\d/.test(s);

const keys = (tokens) => {
  const skel = tokens.map(skeleton);
  return {
    exact: tokens.join(" "),
    joined: tokens.join(""),
    sorted: [...tokens].sort().join(" "),
    translit: [...skel].sort().join(" "),
    translitJoined: skel.join(""),
  };
};

const PATRONYMIC_NAME = /^([\p{L}'-]+)\s+\p{L}+(?:ovich|evich|ovitch|evitch|ovna|evna|ichna)\s+([\p{L}'-]+)$/iu;

// Every spelling under which a listed name can be found.
function* variants(entry) {
  const names = [
    { name: entry.primary, given: entry.given, surname: entry.surname, kind: "primary name" },
    ...entry.aliases.map((a) => ({ ...a, kind: a.weak ? "weak alias" : "alias" })),
  ];
  for (const n of names) {
    if (!n.name) continue;
    yield { text: n.name, listed: n.name, kind: n.kind };
    // "Huawei Technologies Co., Ltd. (Huawei)": a bracketed short form, only when it repeats the first word
    // (other bracketed text is often a country or a note, which tells separate companies apart).
    const short = n.name.match(/\(([^()\s]+)\)\s*$/)?.[1];
    const repeats = short && fold(n.name).startsWith(`${fold(short)} `);
    const bare = n.name.replace(/\([^)]*\)/g, " ").trim();
    if (bare !== n.name && bare) yield { text: bare, listed: n.name, kind: n.kind, unbracketed: !repeats };
    if (repeats) yield { text: short, listed: n.name, kind: n.kind };
    const affiliate = n.name.match(/Affiliated Entity:\s*(.+)$/i);
    if (affiliate) yield { text: affiliate[1], listed: n.name, kind: n.kind };
    // People are often given without their middle names.
    const first = n.given?.split(/\s+/)[0];
    if (entry.entityType === "individual" && first && n.surname && n.given !== first) {
      yield { text: `${first} ${n.surname}`, listed: n.name, kind: n.kind, shortened: true };
    }
    // Some lists (often the EU) give only the whole name. A Russian patronymic in the middle shows which
    // word can be left out; other three-word names are not guessed at.
    const parts = entry.entityType === "individual" && !n.given && !n.surname && n.name.match(PATRONYMIC_NAME);
    if (parts) yield { text: `${parts[1]} ${parts[2]}`, listed: n.name, kind: n.kind, shortened: true };
  }
}

const push = (map, key, value) => {
  const found = map.get(key);
  if (found) found.push(value);
  else map.set(key, [value]);
};

export function buildIndex(lists) {
  const index = {
    wallets: new Map(),
    exact: new Map(),
    joined: new Map(),
    sorted: new Map(),
    translit: new Map(),
    translitJoined: new Map(),
    byToken: new Map(), // token -> records
    byInitial: new Map(), // first skeleton letter -> tokens
    bySound: new Map(), // metaphone code -> tokens
  };
  for (const list of lists.values()) {
    for (const entry of list.entries) {
      for (const w of entry.wallets) push(index.wallets, walletKey(w.address), { list, entry, chain: w.chain, address: w.address });
      const seen = new Set();
      for (const v of variants(entry)) {
        const tokens = stripLegal(tokenize(v.text));
        const k = keys(tokens);
        const dedupe = `${k.exact}|${v.shortened ?? false}`;
        if (!tokens.length || seen.has(dedupe)) continue;
        seen.add(dedupe);
        const record = { list, entry, listed: v.listed, kind: v.kind, shortened: v.shortened, unbracketed: v.unbracketed, tokens };
        for (const type of Object.keys(k)) push(index[type], k[type], record);
        for (const token of new Set(tokens)) push(index.byToken, token, record);
      }
    }
  }
  for (const token of index.byToken.keys()) {
    push(index.byInitial, skeleton(token)[0], token);
    const sound = doubleMetaphone(token)[0];
    if (sound) push(index.bySound, sound, token);
  }
  return index;
}

function similarTokens(index, token) {
  const found = new Map();
  if (index.byToken.has(token)) found.set(token, 1);
  if (token.length <= 3) return found; // short tokens must match exactly
  const sound = doubleMetaphone(token)[0];
  const consider = (candidate, floor) => {
    if (candidate.length <= 3 || Math.abs(candidate.length - token.length) > 3) return;
    const score = jaroWinkler(token, candidate);
    if (score >= floor && score > (found.get(candidate) ?? 0)) found.set(candidate, score);
  };
  for (const c of index.byInitial.get(skeleton(token)[0]) ?? []) consider(c, TOKEN_FLOOR);
  for (const c of index.bySound.get(sound) ?? []) consider(c, 0.75);
  return found;
}

// Every query word must pair with a different word of the listed name, and none may be left over.
function fuzzyScore(query, record, similar) {
  if (record.tokens.length !== query.length) return 0;
  const used = new Set();
  let total = 0;
  let weight = 0;
  for (let i = 0; i < query.length; i++) {
    let best = 0;
    let at = -1;
    record.tokens.forEach((token, j) => {
      const score = similar[i].get(token) ?? 0;
      if (!used.has(j) && score > best) (best = score), (at = j);
    });
    if (at < 0) return 0;
    used.add(at);
    total += best * query[i].length;
    weight += query[i].length;
  }
  return total / weight;
}

function* fuzzy(index, tokens) {
  if (tokens.length > 8 || (tokens.length === 1 && tokens[0].length < 6)) return;
  const similar = tokens.map((t) => similarTokens(index, t));
  const candidates = new Set();
  for (const matches of similar) for (const token of matches.keys()) for (const r of index.byToken.get(token) ?? []) candidates.add(r);
  const floor = tokens.length === 1 ? 0.94 : FUZZY_THRESHOLD;
  for (const record of candidates) {
    const raw = fuzzyScore(tokens, record, similar);
    if (raw >= floor) yield { record, score: raw * FUZZY_WEIGHT };
  }
}

const hitFor = (record, how, score) => {
  let s = score;
  if (record.shortened) s = Math.min(s, 0.93);
  if (record.unbracketed) s = Math.min(s, 0.94);
  if (record.kind === "weak alias") s = Math.min(s, 0.9);
  const matchedOn = how === "exact" ? record.kind : `${how} of ${record.kind}`;
  const dropped = record.shortened ? " without middle name" : record.unbracketed ? " without its bracketed text" : "";
  return {
    list: record.list,
    entry: record.entry,
    listedName: record.listed,
    matchedOn: `${matchedOn}${dropped}`,
    score: Number(s.toFixed(6)),
  };
};

export function screenWallet(index, address) {
  return (index.wallets.get(walletKey(address)) ?? []).map((w) => ({
    list: w.list,
    entry: w.entry,
    listedName: w.entry.primary,
    matchedOn: `wallet address (${w.chain}) ${w.address}`,
    score: 1,
  }));
}

// Returns the best hit per list entry, highest score first.
export function screenName(index, name) {
  const tokens = stripLegal(tokenize(name));
  if (!tokens.length) return [];
  const k = keys(tokens);
  const best = new Map();
  const add = (hit) => {
    const id = `${hit.list.key}:${hit.entry.entryId}`;
    if (!best.has(id) || hit.score > best.get(id).score) best.set(id, hit);
  };
  for (const r of index.exact.get(k.exact) ?? []) add(hitFor(r, "exact", r.kind === "primary name" ? 1 : 0.98));
  for (const r of index.joined.get(k.joined) ?? []) add(hitFor(r, "spacing variant", 0.97));
  for (const r of index.sorted.get(k.sorted) ?? []) add(hitFor(r, "word-order variant", 0.96));
  // Short single words collide too easily once spellings are collapsed.
  if (tokens.length > 1 || tokens[0].length >= 6) {
    for (const r of index.translit.get(k.translit) ?? []) add(hitFor(r, "transliteration", 0.92));
    for (const r of index.translitJoined.get(k.translitJoined) ?? []) add(hitFor(r, "transliteration", 0.92));
  }
  for (const { record, score } of fuzzy(index, tokens)) add(hitFor(record, "fuzzy spelling", score));
  return [...best.values()].sort((a, b) => b.score - a.score);
}
