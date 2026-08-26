import { readFileSync, writeFileSync } from "node:fs";

const stringsXml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/sharedStrings.xml",
  "utf8",
);
const sheetXml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/worksheets/sheet5.xml",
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
const cellRe =
  /<c r="([A-Z]+)(\d+)"([^>]*)>([\s\S]*?)<\/c>|<c r="([A-Z]+)(\d+)"([^>]*)\/>/g;
let m;
while ((m = cellRe.exec(sheetXml))) {
  const col = m[1] || m[5];
  const row = Number(m[2] || m[6]);
  const attrs = m[3] || m[7] || "";
  const inner = m[4] || "";
  const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
  const formula = (inner.match(/<f[^>]*>([\s\S]*?)<\/f>/) || [])[1] || null;
  const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
  const is = (inner.match(/<is>([\s\S]*?)<\/is>/) || [])[1];
  let text = null;
  if (t === "s" && v != null) text = shared[Number(v)];
  else if (t === "inlineStr" && is) {
    text = [...is.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
      .map((x) => decode(x[1]))
      .join("");
  } else if (v != null) text = decode(v);
  cells.push({ addr: `${col}${row}`, col, row, t, text, formula, ci: colIndex(col) });
}

cells.sort((a, b) => a.row - b.row || a.ci - b.ci);
const out = cells
  .map((c) => `${c.addr}\t${JSON.stringify(c.formula ? "=" + c.formula : c.text)}`)
  .join("\n");
writeFileSync("C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/control-panel.txt", out, "utf8");
console.log(out);
