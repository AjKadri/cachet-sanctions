// The landing page and the judge page (/app), rendered on the server so the proof and the list dates
// show without JavaScript.
import { readFileSync } from "node:fs";

const read = (relative) => readFileSync(new URL(relative, import.meta.url), "utf8");
const TEMPLATE = read("../views/app.html");
const LANDING = read("../views/landing.html");
const RECEIPTS = JSON.parse(read("../public/receipts.json"));

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);

// A match line is "name | list entry ID | programme | link", with "similar spelling" before the link
// when the match is fuzzy. The link is always last.
export function matchItem(line) {
  const parts = line.split(" | ");
  const link = /^https?:\/\//.test(parts.at(-1)) ? parts.pop() : null;
  const source = link ? `<a href="${esc(link)}" rel="noopener noreferrer">Official source</a>` : "";
  return `<li><strong>${esc(parts[0])}</strong><span>${esc(parts.slice(1).join(" · "))}</span>${source}</li>`;
}

function receipt(r) {
  const facts = [
    ["Sent (UTC)", r.sent.replace("T", " ").slice(0, 19)],
    ["Miner ID", r.minerId],
    ["Request ID", r.requestId],
    ["Receipt hash", r.receipt.receipt_hash],
    ["Paid", `${Number(r.receipt.amount_uusdc) / 1e6} test USDC (${r.receipt.rail}, epoch ${r.receipt.epoch_id})`],
    ["Time end to end", `${(r.endToEndMs / 1000).toFixed(1)} s`],
    ["Fields kept by Telegraph", Object.entries(r.fieldStatus).map(([k, v]) => `${k} ${v}`).join(", ")],
  ];
  return `<article class="receipt">
<h3>${esc(r.question)}: ${r.result.matched ? "matched" : "no match"}</h3>
<p><a href="https://devnode.telegraphprotocol.com/engine/v1/signal/${esc(r.requestId)}" rel="noopener noreferrer">Telegraph signal record</a> (the Miner there is 804211; the receipt's "6209" is its registration ID).</p>
<details><summary>Receipt details</summary><dl>${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></details>
<details><summary>${r.result.matches.length} matches, with official sources</summary><ul class="plain">${r.result.matches.map(matchItem).join("")}</ul></details>
<details><summary>Raw receipt</summary><pre class="raw">${esc(JSON.stringify(r.receipt, null, 2))}</pre></details>
</article>`;
}

function listRows(lists) {
  if (!lists.size) return `<tr><td colspan="3">Lists are not loaded; screening is unavailable.</td></tr>`;
  return [...lists.values()]
    .map((l) => `<tr><td>${esc(l.label)}</td><td>${esc(l.listDate)}${l.stale ? " (refresh failed, last good copy)" : ""}</td><td>${l.entries.length.toLocaleString("en-GB")}</td></tr>`)
    .join("\n");
}

export const renderPage = (lists) =>
  TEMPLATE.replace("<!--receipts-->", () => RECEIPTS.map(receipt).join("\n")).replace("<!--lists-->", () => listRows(lists));

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// The "clear" card states how many lists are loaded and the day the oldest copy was fetched.
function checkedLine(lists) {
  if (!lists.size) return "Lists are not loaded";
  const fetched = [...lists.values()].map((l) => l.fetchedAt).filter(Boolean).sort();
  return `${lists.size} lists checked${fetched.length ? ` · snapshots ${day(fetched[0])}` : ""}`;
}

export const renderLanding = (lists) => LANDING.replace("<!--checked-->", () => esc(checkedLine(lists)));
