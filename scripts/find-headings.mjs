import { readFileSync } from "node:fs";
const xml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/worksheets/sheet6.xml",
  "utf8",
);
const drawing = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/drawings/drawing2.xml",
  "utf8",
);

for (let i = 112; i <= 142; i++) {
  const hits = [...xml.matchAll(new RegExp(`t="s"><v>${i}</v>`, "g"))].length;
  const hits2 = [...xml.matchAll(new RegExp(`<v>${i}</v>`, "g"))].length;
  console.log(`si ${i}: t=s ${hits}  any v ${hits2}`);
}

const texts = [...drawing.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)].map((x) => x[1]);
console.log("drawing texts", texts.length);
for (const t of texts.slice(0, 80)) console.log(JSON.stringify(t));
