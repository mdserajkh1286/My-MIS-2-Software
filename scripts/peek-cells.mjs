import { readFileSync } from "node:fs";
const xml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/worksheets/sheet6.xml",
  "utf8",
);
for (const addr of ["A1", "C4", "C9", "E10", "E12", "H13", "A14", "C15"]) {
  const re = new RegExp(`<c r="${addr}"[\\s\\S]*?(?:</c>|/>)`, "g");
  const m = xml.match(re);
  console.log(addr, m ? m[0].slice(0, 200) : "NOT FOUND");
}
