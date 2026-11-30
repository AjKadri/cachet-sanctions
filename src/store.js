// Downloads the official lists, keeps the last good copy on disk, and loads them into memory.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseOfac } from "./lists/ofac.js";
import { parseCsl } from "./lists/csl.js";
import { parseUk } from "./lists/uk.js";
import { parseEu } from "./lists/eu.js";
import { parseUn } from "./lists/un.js";

// min = fewest entries we accept; fewer means a truncated download or a changed format.
export const SOURCES = [
  { key: "ofac", label: "OFAC SDN", parse: parseOfac, min: 10_000, url: "https://www.treasury.gov/ofac/downloads/sdn.xml" },
  { key: "csl", label: "US Consolidated Screening List", parse: parseCsl, min: 4_000, url: "https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv" },
  { key: "uk", label: "UK Sanctions List", parse: parseUk, min: 3_000, url: "https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml" },
  // Public download link as published in the data.europa.eu catalogue entry for the EU consolidated list.
  { key: "eu", label: "EU Financial Sanctions", parse: parseEu, min: 3_000, url: "https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw" },
  { key: "un", label: "UN Security Council Consolidated List", parse: parseUn, min: 500, url: "https://scsanctions.un.org/resources/xml/en/consolidated.xml" },
];

export function parseList(source, text, meta) {
  const list = source.parse(text, { fetchedDate: (meta.lastModified ?? meta.fetchedAt).slice(0, 10) });
  if (list.entries.length < source.min) {
    throw new Error(`${source.key}: only ${list.entries.length} entries, expected at least ${source.min}`);
  }
  return { key: source.key, label: source.label, sourceUrl: source.url, fetchedAt: meta.fetchedAt, stale: !!meta.stale, ...list };
}

const paths = (dir, key) => ({ raw: path.join(dir, `${key}.raw`), meta: path.join(dir, `${key}.meta.json`) });

export async function loadFromDisk(source, dir) {
  const p = paths(dir, source.key);
  const [text, meta] = await Promise.all([readFile(p.raw, "utf8"), readFile(p.meta, "utf8")]);
  return parseList(source, text, JSON.parse(meta));
}

// Replaces the copy on disk only after the new file has parsed successfully.
export async function download(source, dir) {
  const res = await fetch(source.url, { signal: AbortSignal.timeout(600_000) });
  if (!res.ok) throw new Error(`${source.key}: download failed with HTTP ${res.status}`);
  const text = await res.text();
  const modified = res.headers.get("last-modified");
  const meta = { fetchedAt: new Date().toISOString(), lastModified: modified ? new Date(modified).toISOString() : null };
  const list = parseList(source, text, meta);
  await mkdir(dir, { recursive: true });
  const p = paths(dir, source.key);
  await writeFile(`${p.raw}.tmp`, text);
  await rename(`${p.raw}.tmp`, p.raw);
  await writeFile(p.meta, JSON.stringify(meta));
  return list;
}

// Records on disk that the kept copy could not be refreshed, so whoever loads it next says so.
async function markStale(dir, key) {
  const file = paths(dir, key).meta;
  try {
    await writeFile(file, JSON.stringify({ ...JSON.parse(await readFile(file, "utf8")), stale: true }));
  } catch {
    // no earlier copy to mark
  }
}

// Returns every list it can. A failed refresh keeps the previous copy and records the error.
export async function refreshAll(dir, previous = new Map(), onError = () => {}) {
  const lists = new Map(previous);
  for (const source of SOURCES) {
    try {
      lists.set(source.key, await download(source, dir));
    } catch (error) {
      onError(source, error);
      await markStale(dir, source.key);
      const kept = lists.get(source.key);
      if (kept) lists.set(source.key, { ...kept, stale: true });
    }
  }
  return lists;
}

// True if any list is missing or was fetched longer ago than maxAgeMs.
export async function isOutdated(dir, maxAgeMs, now = Date.now()) {
  for (const source of SOURCES) {
    try {
      const meta = JSON.parse(await readFile(paths(dir, source.key).meta, "utf8"));
      if (now - Date.parse(meta.fetchedAt) > maxAgeMs) return true;
    } catch {
      return true;
    }
  }
  return false;
}

export async function loadAll(dir, onError = () => {}) {
  const lists = new Map();
  for (const source of SOURCES) {
    try {
      lists.set(source.key, await loadFromDisk(source, dir));
    } catch (error) {
      onError(source, error);
    }
  }
  return lists;
}
