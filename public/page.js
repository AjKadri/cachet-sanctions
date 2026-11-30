const $ = (id) => document.getElementById(id);

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// A match line is "name | list entry ID | programme | link", with "similar spelling" before the link
// when the match is fuzzy. The link is always last.
function matchItem(line) {
  const parts = line.split(" | ");
  const link = /^https?:\/\//.test(parts.at(-1)) ? parts.pop() : null;
  const item = el("li");
  item.append(el("strong", parts[0]), el("span", parts.slice(1).join(" · ")));
  if (link) {
    const a = el("a", "Official source");
    a.href = link;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    item.append(a);
  }
  return item;
}

function matchList(matches) {
  const list = el("ul", undefined, "matches");
  list.append(...matches.map(matchItem));
  return list;
}

function show(answer, ms) {
  const common = answer.matched && answer.match_score <= 0.7;
  const verdict = !answer.matched ? "No match" : common ? "Possible match: check identity" : "Match";
  const box = el("div", undefined, answer.matched ? "result hit" : "result clear");
  box.append(el("h3", verdict), el("p", `Score ${answer.match_score} · answered in ${ms} ms`), el("p", answer.reason));
  if (answer.matches.length) box.append(matchList(answer.matches));
  const checked = el("details");
  checked.append(el("summary", "Lists checked"), el("p", answer.lists_checked.join("; ")));
  box.append(checked);
  $("answer").replaceChildren(box);
}

async function screen(name) {
  $("answer").replaceChildren(el("p", "Screening…"));
  const started = performance.now();
  try {
    const res = await fetch("screen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    const answer = await res.json();
    if (answer.matched === null || answer.matched === undefined) throw new Error(answer.reason ?? answer.error);
    show(answer, Math.round(performance.now() - started));
  } catch (error) {
    $("answer").replaceChildren(el("p", `Not screened: ${error.message.replace(/^Not screened:\s*/, "").replace(/\.$/, "")}. This is not a "clear" result.`, "result hit"));
  }
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  screen($("name").value);
});
for (const button of document.querySelectorAll(".examples button")) {
  button.addEventListener("click", () => {
    $("name").value = button.textContent;
    screen(button.textContent);
  });
}
