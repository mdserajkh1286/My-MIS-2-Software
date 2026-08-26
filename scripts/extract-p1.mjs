import { readFileSync, writeFileSync } from "node:fs";

const stringsXml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/sharedStrings.xml",
  "utf8",
);
const sheetXml = readFileSync(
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
  cells.push({
    addr: `${col}${row}`,
    col,
    row,
    t,
    v: v ?? null,
    text,
    formula,
  });
}

const merges = [...sheetXml.matchAll(/<mergeCell ref="([^"]+)"/g)].map(
  (x) => x[1],
);
const dimension = (sheetXml.match(/<dimension ref="([^"]+)"/) || [])[1];
const sheetDataStart = sheetXml.indexOf("<sheetData>");
const sheetDataEnd = sheetXml.indexOf("</sheetData>");

writeFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/p1-extract.json",
  JSON.stringify(
    {
      dimension,
      merges,
      cells,
      maxRow: Math.max(...cells.map((c) => c.row)),
      cols: [...new Set(cells.map((c) => c.col))],
    },
    null,
    2,
  ),
  "utf8",
);

const byRow = new Map();
for (const cell of cells) {
  if (!byRow.has(cell.row)) byRow.set(cell.row, []);
  byRow.get(cell.row).push(cell);
}

let summary = `dimension=${dimension} merges=${merges.length} cells=${cells.length} maxRow=${Math.max(...cells.map((c) => c.row))}\n`;
summary += "MERGES\n" + merges.join("\n") + "\n\n";
for (const row of [...byRow.keys()].sort((a, b) => a - b)) {
  const line = byRow
    .get(row)
    .sort((a, b) => a.addr.localeCompare(b.addr, "en", { numeric: true }))
    .map((c) => {
      const val = c.formula ? `=${c.formula}` : (c.text ?? "");
      return `${c.addr}:${JSON.stringify(val)}`;
    })
    .join(" | ");
  summary += `R${row} ${line}\n`;
}
writeFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/p1-summary.txt",
  summary,
  "utf8",
);
console.log(summary.slice(0, 4000));
console.log("... written ...");
console.log("sheetData bytes", sheetDataEnd - sheetDataStart);
