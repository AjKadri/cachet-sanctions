// Name normalisation (matching steps 2 and 4 of the build brief).

const SPECIAL = { ø: "o", ł: "l", đ: "d", ß: "ss", æ: "ae", œ: "oe", þ: "th", ı: "i", ħ: "h" };

const LEGAL_PHRASES = [
  "public joint stock company",
  "open joint stock company",
  "closed joint stock company",
  "private joint stock company",
  "joint stock company",
  "limited liability company",
].map((p) => p.split(" "));

const LEGAL_TOKENS = new Set(
  ("ltd limited llc llp lp inc incorporated corp corporation co company plc gmbh ag sa sas srl spa bv nv " +
    "jsc ojsc pjsc cjsc zao oao ooo pao ao fze fzco fzc fzllc pte pvt pty bhd").split(" "),
);

export function fold(text) {
  return String(text)
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[øłđßæœþıħ]/g, (c) => SPECIAL[c]);
}

export function tokenize(text) {
  return fold(text)
    .replace(/['’‘`´ʼʻ]/g, "")
    .replace(/(?<![\p{L}\p{N}])(\p{L})\.(?=\p{L}(?![\p{L}\p{N}]))/gu, "$1") // l.l.c -> llc
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

// Drop company forms from the start and end of a name, never leaving it empty.
export function stripLegal(tokens) {
  let t = tokens;
  const startsWith = (p) => p.every((w, i) => t[i] === w);
  const endsWith = (p) => p.every((w, i) => t[t.length - p.length + i] === w);
  for (let changed = true; changed; ) {
    changed = false;
    for (const p of LEGAL_PHRASES) {
      if (t.length > p.length && startsWith(p)) (t = t.slice(p.length)), (changed = true);
      if (t.length > p.length && endsWith(p)) (t = t.slice(0, -p.length)), (changed = true);
    }
    if (t.length > 1 && LEGAL_TOKENS.has(t[0])) (t = t.slice(1)), (changed = true);
    if (t.length > 1 && LEGAL_TOKENS.has(t.at(-1))) (t = t.slice(0, -1)), (changed = true);
  }
  return t;
}

// Collapse common romanisation differences so that, e.g., Ramsan Kadyrow == Ramzan Kadyrov.
export function skeleton(token) {
  return token
    .replace(/dzh/g, "j")
    .replace(/tch/g, "ch")
    .replace(/off$/, "ov")
    .replace(/kh/g, "h")
    .replace(/ph/g, "f")
    .replace(/ck/g, "k")
    .replace(/q/g, "k")
    .replace(/x/g, "ks")
    .replace(/w/g, "v")
    .replace(/ou|oo/g, "u")
    .replace(/ee/g, "i")
    .replace(/[yj]/g, "i")
    .replace(/z/g, "s")
    .replace(/(.)\1+/g, "$1");
}
