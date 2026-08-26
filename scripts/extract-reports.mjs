import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const UNZIPPED = join(process.env.TEMP, "mis2-xlsm", "unzipped", "xl");
const OUT_DIR = join(ROOT, "src", "reports", "templates");

const SHEETS = [
  { id: "P1", name: "Report-P1", file: "sheet6.xml", printArea: "A1:AN22" },
  { id: "P2", name: "Report-P2", file: "sheet7.xml", printArea: "A1:AT101" },
  { id: "P3", name: "Report-P3", file: "sheet8.xml", printArea: "A1:AQ100" },
  { id: "P4", name: "Report-P4", file: "sheet9.xml", printArea: "A1:AG100" },
  { id: "P5", name: "Report-P5", file: "sheet10.xml", printArea: "A1:AK100" },
  { id: "P6", name: "Report-P6", file: "sheet11.xml", printArea: "A1:AF100" },
  { id: "P7", name: "Report-P7", file: "sheet12.xml", printArea: "A1:AS101" },
  { id: "P8", name: "Report-P8", file: "sheet13.xml", printArea: "A1:AI101" },
  { id: "P9", name: "Report-P9", file: "sheet14.xml", printArea: "A1:AQ100" },
  { id: "P10", name: "Report-P10", file: "sheet15.xml", printArea: "A1:AQ100" },
];

function decode(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#xA;/g, "\n")
    .replace(/&#10;/g, "\n");
}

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

function parseA1(addr) {
  const m = /^([A-Z]+)(\d+)$/.exec(addr);
  if (!m) throw new Error(`Bad address ${addr}`);
  return { col: colIndex(m[1]), row: Number(m[2]) };
}

function parseRange(ref) {
  const [start, end] = ref.split(":");
  const a = parseA1(start);
  const b = end ? parseA1(end) : a;
  return {
    startCol: Math.min(a.col, b.col),
    startRow: Math.min(a.row, b.row),
    endCol: Math.max(a.col, b.col),
    endRow: Math.max(a.row, b.row),
  };
}

function shiftFormula(formula, fromAddr, toAddr) {
  const from = parseA1(fromAddr);
  const to = parseA1(toAddr);
  const dCol = to.col - from.col;
  const dRow = to.row - from.row;
  if (dCol === 0 && dRow === 0) return formula;
  return formula.replace(/(\$?)([A-Z]+)(\$?)(\d+)/g, (all, absCol, col, absRow, row) => {
    const nextCol = absCol ? col : colName(colIndex(col) + dCol);
    const nextRow = absRow ? row : String(Number(row) + dRow);
    return `${absCol}${nextCol}${absRow}${nextRow}`;
  });
}

function parseSharedStrings(xml) {
  const shared = [];
  for (const match of xml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    const texts = [...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) =>
      decode(x[1]),
    );
    shared.push(texts.join(""));
  }
  return shared;
}

function attr(xml, name) {
  const m = xml.match(new RegExp(`${name}="([^"]*)"`));
  return m ? m[1] : null;
}

function parseSheet(xml, shared, printArea) {
  const print = parseRange(printArea);
  const dimension = attr(xml, "dimension ref") || attr(xml.replace(/.*<dimension /, "<dimension "), "ref");
  const dimMatch = xml.match(/<dimension ref="([^"]+)"/);
  const pageSetupMatch = xml.match(/<pageSetup\b([^/]*)\/>/);
  const pageMarginsMatch = xml.match(/<pageMargins\b([^/]*)\/>/);
  const printOptionsMatch = xml.match(/<printOptions\b([^/]*)\/>/);
  const headerFooterMatch = xml.match(/<headerFooter\b[^>]*>([\s\S]*?)<\/headerFooter>|<headerFooter\b([^/]*)\/>/);
  const autoFilter = xml.match(/<autoFilter ref="([^"]+)"/);
  const dataValidations = [...xml.matchAll(/<dataValidation\b([^>]*)>([\s\S]*?)<\/dataValidation>|<dataValidation\b([^/]*)\/>/g)].map(
    (m) => ({ attrs: (m[1] || m[3] || "").trim(), body: m[2] || "" }),
  );

  const merges = [...xml.matchAll(/<mergeCell ref="([^"]+)"/g)].map((x) => x[1]);
  const cols = [...xml.matchAll(/<col\b([^/]*)\/>/g)].map((m) => {
    const a = m[1];
    return {
      min: Number(attr(`x ${a}`, "min")),
      max: Number(attr(`x ${a}`, "max")),
      width: Number(attr(`x ${a}`, "width")),
      hidden: attr(`x ${a}`, "hidden") === "1",
    };
  });

  const rows = [];
  const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
  let rowMatch;
  while ((rowMatch = rowRe.exec(xml))) {
    const rowAttrs = rowMatch[1];
    const r = Number(attr(`x ${rowAttrs}`, "r"));
    const ht = attr(`x ${rowAttrs}`, "ht");
    const hidden = attr(`x ${rowAttrs}`, "hidden") === "1";
    if (r < print.startRow || r > print.endRow) continue;
    rows.push({
      r,
      height: ht ? Number(ht) : null,
      hidden,
    });
  }

  const sharedFormulas = new Map();
  const cells = [];
  const cellRe = /<c r="([A-Z]+)(\d+)"([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let cellMatch;
  while ((cellMatch = cellRe.exec(xml))) {
    const col = cellMatch[1];
    const row = Number(cellMatch[2]);
    if (
      colIndex(col) < print.startCol ||
      colIndex(col) > print.endCol ||
      row < print.startRow ||
      row > print.endRow
    ) {
      continue;
    }
    const attrs = cellMatch[3] || "";
    const inner = cellMatch[4] || "";
    const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "n";
    const s = (attrs.match(/ s="([^"]+)"/) || [])[1] || null;
    const fMatch = inner.match(/<f([^>]*)(?:\/>|>([\s\S]*?)<\/f>)/);
    let formula = null;
    if (fMatch) {
      const fAttrs = fMatch[1] || "";
      const fBody = fMatch[2] ? decode(fMatch[2]) : "";
      const si = (fAttrs.match(/ si="([^"]+)"/) || [])[1];
      const fType = (fAttrs.match(/ t="([^"]+)"/) || [])[1];
      const ref = (fAttrs.match(/ ref="([^"]+)"/) || [])[1];
      if (fType === "shared" && si != null) {
        if (fBody) sharedFormulas.set(si, { master: `${col}${row}`, formula: fBody, ref });
        const shared = sharedFormulas.get(si);
        formula = shared
          ? shiftFormula(shared.formula, shared.master, `${col}${row}`)
          : fBody || null;
      } else {
        formula = fBody || null;
      }
    }
    const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    const is = (inner.match(/<is>([\s\S]*?)<\/is>/) || [])[1];
    let value = null;
    if (t === "s" && v != null) value = shared[Number(v)] ?? null;
    else if (t === "inlineStr" && is) {
      value = [...is.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
        .map((x) => decode(x[1]))
        .join("");
    } else if (t === "str" && v != null) value = decode(v);
    else if (t === "b" && v != null) value = v === "1";
    else if (v != null) value = decode(v);

    if (formula == null && value == null && !s) continue;
    cells.push({
      addr: `${col}${row}`,
      col,
      row,
      type: t,
      style: s,
      formula,
      value,
    });
  }

  const pageSetup = {};
  if (pageSetupMatch) {
    const a = pageSetupMatch[1];
    for (const key of [
      "paperSize",
      "orientation",
      "fitToWidth",
      "fitToHeight",
      "scale",
      "horizontalDpi",
      "verticalDpi",
      "pageOrder",
      "cellComments",
      "errors",
    ]) {
      const val = attr(`x ${a}`, key);
      if (val != null) pageSetup[key] = val;
    }
  }
  const pageMargins = {};
  if (pageMarginsMatch) {
    const a = pageMarginsMatch[1];
    for (const key of ["left", "right", "top", "bottom", "header", "footer"]) {
      const val = attr(`x ${a}`, key);
      if (val != null) pageMargins[key] = Number(val);
    }
  }
  const printOptions = {};
  if (printOptionsMatch) {
    const a = printOptionsMatch[1];
    for (const key of [
      "horizontalCentered",
      "verticalCentered",
      "headings",
      "gridLines",
    ]) {
      const val = attr(`x ${a}`, key);
      if (val != null) printOptions[key] = val;
    }
  }

  return {
    dimension: dimMatch ? dimMatch[1] : dimension,
    printArea,
    print,
    merges: merges.filter((ref) => {
      const r = parseRange(ref);
      return r.startRow <= print.endRow && r.endRow >= print.startRow;
    }),
    cols,
    rows,
    cells,
    pageSetup,
    pageMargins,
    printOptions,
    autoFilter: autoFilter ? autoFilter[1] : null,
    dataValidations,
    headerFooter: headerFooterMatch ? headerFooterMatch[0].slice(0, 500) : null,
    formulaCount: cells.filter((c) => c.formula).length,
  };
}

function functionNames(formula) {
  return [...formula.matchAll(/([A-Z][A-Z0-9.]+)\(/gi)].map((m) =>
    m[1].toUpperCase(),
  );
}

const stringsXml = readFileSync(join(UNZIPPED, "sharedStrings.xml"), "utf8");
const shared = parseSharedStrings(stringsXml);
mkdirSync(OUT_DIR, { recursive: true });

const index = [];
const allFunctions = new Map();
const summaryLines = [];

for (const sheet of SHEETS) {
  const xml = readFileSync(join(UNZIPPED, "worksheets", sheet.file), "utf8");
  const parsed = parseSheet(xml, shared, sheet.printArea);
  const template = {
    id: sheet.id,
    name: sheet.name,
    sourceFile: sheet.file,
    ...parsed,
  };
  writeFileSync(
    join(OUT_DIR, `${sheet.id}.json`),
    JSON.stringify(template),
    "utf8",
  );

  const fns = new Map();
  for (const cell of parsed.cells) {
    if (!cell.formula) continue;
    for (const fn of functionNames(cell.formula)) {
      fns.set(fn, (fns.get(fn) || 0) + 1);
      allFunctions.set(fn, (allFunctions.get(fn) || 0) + 1);
    }
  }

  index.push({
    id: sheet.id,
    name: sheet.name,
    printArea: sheet.printArea,
    rows: parsed.print.endRow - parsed.print.startRow + 1,
    cols: parsed.print.endCol - parsed.print.startCol + 1,
    usedCells: parsed.cells.length,
    formulaCells: parsed.formulaCount,
    merges: parsed.merges.length,
    autoFilter: parsed.autoFilter,
    dataValidations: parsed.dataValidations.length,
    pageSetup: parsed.pageSetup,
    pageMargins: parsed.pageMargins,
    printOptions: parsed.printOptions,
    functions: Object.fromEntries(fns),
  });

  summaryLines.push(
    `${sheet.id} print=${sheet.printArea} cells=${parsed.cells.length} formulas=${parsed.formulaCount} merges=${parsed.merges.length} setup=${JSON.stringify(parsed.pageSetup)} functions=${JSON.stringify(Object.fromEntries(fns))}`,
  );
}

writeFileSync(
  join(OUT_DIR, "index.json"),
  JSON.stringify({ sheets: index, functions: Object.fromEntries(allFunctions) }, null, 2),
  "utf8",
);
console.log(summaryLines.join("\n"));
console.log("ALL FUNCTIONS", Object.fromEntries(allFunctions));
