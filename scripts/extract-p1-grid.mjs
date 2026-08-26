import { readFileSync, writeFileSync } from "node:fs";

const extract = JSON.parse(
  readFileSync("C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/p1-extract.json", "utf8"),
);

function colIndex(col) {
  let n = 0;
  for (const ch of col) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

function colName(n) {
  let s = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

const byAddr = new Map(extract.cells.map((c) => [c.addr, c]));
let out = `dimension=${extract.dimension}\nmerges=${extract.merges.join(", ")}\n\n`;

for (let row = 1; row <= 22; row++) {
  out += `\n===== ROW ${row} =====\n`;
  for (let i = 1; i <= 41; i++) {
    const addr = `${colName(i)}${row}`;
    const cell = byAddr.get(addr);
    if (!cell) continue;
    const val = cell.formula ? `=${cell.formula}` : cell.text;
    out += `${addr}\t${JSON.stringify(val)}\n`;
  }
}

writeFileSync("C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/p1-grid-1-22.txt", out, "utf8");
console.log(out);
