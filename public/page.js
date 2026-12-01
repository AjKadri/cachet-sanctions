// The free check on /app. Same engine as the paid route, called directly.
const $ = (id) => document.getElementById(id);

// Paid requests already recorded in evidence/ for the example chips: signal hash and the day sent.
const PAID = {
  "Ramsan Kadyrow": ["0x5feeda7a2399e197822ecec398b2a0b062713af15d0621f6d1ddd160190e742a", "27 Nov 2026"],
  "0x252a8bd2319d8a555b872990601221b3a2053bce": ["0xe7a3cdfdf8d9569f55dbb81997baf6d5392fccfc5679af57341b74b6375da3b0", "27 Nov 2026"],
  Hikvision: ["0xdd92232bd01496d5eee711567b344b6c952b4912dc0ff1604e88bc65ea8bff05", "30 Nov 2026"],
  "Mohammed Ali": ["0xf92b050ff38001def1618bac815559e275b66ae767c3bc7c8630ae0dd6204357", "27 Nov 2026"],
};

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href) {
  const a = el("a", text);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

// A match line is "name | list entry ID | programme | link", with "similar spelling" before the link
// when the match is fuzzy. The link is always last.
function matchItem(line) {
  const parts = line.split(" | ");
  const url = /^https?:\/\//.test(parts.at(-1)) ? parts.pop() : null;
  const [name, entry = "", programme = "", similar] = parts;
  const [list, id] = entry.split(" entry ");
  const who = el("div");
  who.append(el("strong", name));
  if (similar) who.append(el("br"), el("span", similar, "badge"));
  const where = el("div");
  where.append(el("span", id ? `Entry ${id}` : "", "id"), el("br"), el("span", list), el("br"), el("span", programme));
  const item = el("li");
  item.append(who, where);
  if (url) item.append(link("Official source", url));
  return item;
}

function show(answer, ms, query) {
  // A very common name carries the confirm-identity note and is shown as a possible match, not a real one.
  const maybe = answer.matched && /very common name/.test(answer.reason);
  const box = el("div", undefined, !answer.matched ? "result clear" : maybe ? "result maybe" : "result hit");
  box.append(el("h3", !answer.matched ? "CLEAR" : maybe ? "POSSIBLE MATCH · CHECK IDENTITY" : "MATCH", "verdict"));
  box.append(el("p", `Score ${answer.match_score} · answered in ${ms} ms`, "small"), el("p", answer.reason));
  if (answer.matches.length) {
    const rows = el("ul", undefined, "matches");
    rows.append(...answer.matches.map(matchItem));
    box.append(rows);
  }
  const dates = el("ul", undefined, "dates");
  dates.append(...answer.lists_checked.map((l) => el("li", l)));
  box.append(el("p", "Lists checked, with snapshot dates", "qualifier"), dates);
  if (Object.hasOwn(PAID, query)) {
    const [hash, sent] = PAID[query];
    const paid = el("p", undefined, "paid");
    paid.append(link("Paid version on Telegraph: view receipt →", `https://devnode.telegraphprotocol.com/engine/v1/signal/${hash}`), el("br"), el("span", `Recorded ${sent}, not sent now.`, "small"));
    box.append(paid);
  }
  $("answer").replaceChildren(box);
}

// Never shown as clear or as a match: nothing was screened.
function notScreened(why) {
  const box = el("div", undefined, "result none");
  box.append(el("h3", "NOT SCREENED", "verdict"), el("p", `${why} This is not a "clear" result.`));
  $("answer").replaceChildren(box);
}

let latest = 0;
async function screen(query) {
  const turn = ++latest;
  const button = $("form").querySelector("button");
  for (const chip of document.querySelectorAll(".chip")) chip.setAttribute("aria-pressed", String(chip.dataset.q === query));
  if (!/[\p{L}\p{N}]/u.test(query)) return notScreened("Enter a name or wallet address with letters or digits.");
  button.setAttribute("aria-busy", "true");
  $("answer").replaceChildren(el("p", "Screening…"));
  const started = performance.now();
  try {
    const res = await fetch("/screen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: query }) });
    const answer = await res.json();
    if (answer.matched === null || answer.matched === undefined) throw new Error(answer.reason ?? answer.error);
    if (turn === latest) show(answer, Math.round(performance.now() - started), query);
  } catch (error) {
    if (turn === latest) notScreened(`${error.message.replace(/^Not screened:\s*/, "").replace(/\.$/, "")}.`);
  } finally {
    if (turn === latest) button.removeAttribute("aria-busy");
  }
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  screen($("name").value.trim());
});
for (const chip of document.querySelectorAll(".chip")) {
  chip.addEventListener("click", () => {
    $("name").value = chip.dataset.q;
    screen(chip.dataset.q);
    $("answer").scrollIntoView({ block: "nearest" });
  });
}
