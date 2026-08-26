import { readFileSync, writeFileSync } from "node:fs";

const stringsXml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/sharedStrings.xml",
  "utf8",
);
const xml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/worksheets/sheet6.xml",
  "utf8",
);

function decode(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#xA;/g, "\n");
}

const shared = [];
for (const match of stringsXml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
  const texts = [...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) =>
    decode(x[1]),
  );
  shared.push(texts.join(""));
}

function colIndex(col) {
  let n = 0;
  for (const ch of col) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

const cells = [];
for (const m of xml.matchAll(/<c r="([A-Z]+)(\d+)"([^\/]*?)(\/>|>([\s\S]*?)<\/c>)/g)) {
  const col = m[1];
  const row = Number(m[2]);
  const attrs = m[3];
  const inner = m[5] || "";
  const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
  const formula = (inner.match(/<f[^>]*>([\s\S]*?)<\/f>/) || [])[1] || null;
  const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
  let text = null;
  if (t === "s" && v != null) text = shared[Number(v)];
  else if (formula) text = null;
  else if (v != null) text = v;
  cells.push({
    addr: `${col}${row}`,
    col,
    row,
    ci: colIndex(col),
    t,
    v: v ?? null,
    text,
    formula: formula ? decode(formula) : null,
  });
}

const merges = [...xml.matchAll(/<mergeCell ref="([^"]+)"/g)].map((x) => x[1]);

cells.sort((a, b) => a.row - b.row || a.ci - b.ci);

let out = "";
for (const c of cells.filter((c) => c.row <= 22)) {
  const val = c.formula ? `=${c.formula}` : c.text;
  if (val == null) continue;
  out += `${c.addr}\t${JSON.stringify(val)}\n`;
}
writeFileSync("C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/p1-correct.txt", out, "utf8");
console.log(out);
console.log("MERGES", merges.join(", "));
console.log("formula cells row15-21", cells.filter(c => c.formula && c.row>=15 && c.row<=21).map(c => c.addr+"="+c.formula).join("\n"));
