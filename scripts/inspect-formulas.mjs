import { readFileSync } from "node:fs";

function sample(id) {
  const t = JSON.parse(readFileSync(`src/reports/templates/${id}.json`, "utf8"));
  const formulas = t.cells.filter((c) => c.formula);
  console.log("\n====", id, "formulas", formulas.length);
  for (const c of formulas.slice(0, 8)) {
    console.log(c.addr, "=", c.formula, "cached=", c.value);
  }
  const noFn = formulas.filter((c) => !/[A-Za-z]+\(/.test(c.formula));
  console.log("arithmetic-only", noFn.length);
  for (const c of noFn.slice(0, 8)) console.log(" ", c.addr, c.formula, "cached=", c.value);
}

for (const id of ["P1", "P8", "P9", "P10"]) sample(id);
