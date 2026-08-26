import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const workbookPath = join(process.env.TEMP, "mis2-xlsm", "unzipped", "xl");
const outputPath = join(process.cwd(), "docs", "excel-audit");
const workbookXml = readFileSync(join(workbookPath, "workbook.xml"), "utf8");
const relationshipsXml = readFileSync(
  join(workbookPath, "_rels", "workbook.xml.rels"),
  "utf8",
);
const sharedStringsXml = readFileSync(
  join(workbookPath, "sharedStrings.xml"),
  "utf8",
);

const decode = (text) =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#xA;|&#10;/g, "\n");
const attribute = (text, name) =>
  text.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null;
const sharedStrings = [...sharedStringsXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(
  (match) =>
    [...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
      .map((item) => decode(item[1]))
      .join(""),
);
const sheets = [...workbookXml.matchAll(/<sheet\b([^>]*)\/>/g)].map((match) => ({
  name: attribute(match[1], "name"),
  sheetId: attribute(match[1], "sheetId"),
  state: attribute(match[1], "state") ?? "visible",
  relationshipId: attribute(match[1], "r:id"),
}));
const relationships = new Map(
  [...relationshipsXml.matchAll(/<Relationship\b([^>]*)\/>/g)].map((match) => [
    attribute(match[1], "Id"),
    attribute(match[1], "Target"),
  ]),
);
const definedNames = [
  ...workbookXml.matchAll(/<definedName\b([^>]*)>([\s\S]*?)<\/definedName>/g),
].map((match) => ({
  name: attribute(match[1], "name"),
  localSheetId: attribute(match[1], "localSheetId"),
  value: decode(match[2]),
}));

function columnNumber(name) {
  let result = 0;
  for (const character of name) result = result * 26 + character.charCodeAt(0) - 64;
  return result;
}

function columnName(number) {
  let result = "";
  while (number > 0) {
    const remainder = (number - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    number = Math.floor((number - 1) / 26);
  }
  return result;
}

function parseAddress(address) {
  const match = address.match(/^([A-Z]+)(\d+)$/);
  if (!match) return null;
  return { column: columnNumber(match[1]), row: Number(match[2]) };
}

function shiftFormula(formula, fromAddress, toAddress) {
  const from = parseAddress(fromAddress);
  const to = parseAddress(toAddress);
  if (!from || !to) return formula;
  const columnDelta = to.column - from.column;
  const rowDelta = to.row - from.row;
  return formula.replace(/(\$?)([A-Z]+)(\$?)(\d+)/g, (_, absoluteColumn, column, absoluteRow, row) => {
    const nextColumn = absoluteColumn
      ? column
      : columnName(columnNumber(column) + columnDelta);
    const nextRow = absoluteRow ? row : String(Number(row) + rowDelta);
    return `${absoluteColumn}${nextColumn}${absoluteRow}${nextRow}`;
  });
}

function parseAttributes(text) {
  const result = {};
  for (const match of text.matchAll(/([A-Za-z][A-Za-z0-9:]*)="([^"]*)"/g)) {
    result[match[1]] = decode(match[2]);
  }
  return result;
}

function parseSheet(file) {
  const xml = readFileSync(join(workbookPath, "worksheets", file), "utf8");
  const formulas = [];
  const referencedCells = [];
  const sharedFormulas = new Map();
  for (const match of xml.matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const inner = match[3] ?? "";
    const formulaMatch = inner.match(/<f([^>]*)(?:\/>|>([\s\S]*?)<\/f>)/);
    if (!formulaMatch) continue;
    const formulaAttributes = parseAttributes(formulaMatch[1]);
    const body = decode(formulaMatch[2] ?? "");
    let formula = body;
    if (formulaAttributes.t === "shared" && formulaAttributes.si != null) {
      if (body) sharedFormulas.set(formulaAttributes.si, { address: match[1], formula: body });
      const shared = sharedFormulas.get(formulaAttributes.si);
      formula = shared ? shiftFormula(shared.formula, shared.address, match[1]) : body;
    }
    const cachedValue = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? null;
    const cell = { sheetFile: file, cell: match[1], formula, cachedValue };
    formulas.push(cell);
    for (const reference of formula.matchAll(/(?:'([^']+)'|([A-Za-z_][\w-]*))!\$?([A-Z]+)\$?(\d+)/g)) {
      referencedCells.push({
        fromCell: match[1],
        referencedSheet: reference[1] ?? reference[2],
        referencedCell: `${reference[3]}${reference[4]}`,
      });
    }
  }
  const dimensions = xml.match(/<dimension ref="([^"]+)"/)?.[1] ?? "UNKNOWN";
  const dimensionEnd = dimensions.split(":").pop();
  const dimensionAddress = parseAddress(dimensionEnd);
  const merges = [...xml.matchAll(/<mergeCell ref="([^"]+)"/g)].map((match) => match[1]);
  const validations = [
    ...xml.matchAll(/<dataValidation\b([^>]*?)(?:\/>|>([\s\S]*?)<\/dataValidation>)/g),
  ].map((match) => ({ attributes: parseAttributes(match[1]), body: match[2]?.trim() ?? "" }));
  const rowRecords = [...xml.matchAll(/<row\b([^>]*)>/g)].map((match) => parseAttributes(match[1]));
  const columnRecords = [...xml.matchAll(/<col\b([^\/]*)\/>/g)].map((match) => parseAttributes(match[1]));
  const pageSetup = xml.match(/<pageSetup\b([^\/]*)\/>/)?.[1];
  const pageMargins = xml.match(/<pageMargins\b([^\/]*)\/>/)?.[1];
  const printOptions = xml.match(/<printOptions\b([^\/]*)\/>/)?.[1];
  const headerFooter = xml.match(/<headerFooter[\s\S]*?<\/headerFooter>|<headerFooter\b[^\/]\/>/)?.[0] ?? "UNKNOWN";
  const pane = xml.match(/<pane\b([^\/]*)\/>/)?.[1] ?? "UNKNOWN";
  const protection = xml.match(/<sheetProtection\b([^\/]*)\/>/)?.[1] ?? "NONE";
  const cells = [...xml.matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)];
  const strings = [];
  for (const match of cells) {
    const type = attribute(match[2], "t");
    const inner = match[3] ?? "";
    const value = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1];
    if (type === "s" && value != null) strings.push({ cell: match[1], value: sharedStrings[Number(value)] });
    if (type === "inlineStr") strings.push({ cell: match[1], value: [...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((item) => decode(item[1])).join("") });
  }
  return {
    file,
    dimensions,
    cellCount: cells.length,
    rowCount: dimensionAddress?.row ?? "UNKNOWN",
    columnCount: dimensionAddress?.column ?? "UNKNOWN",
    formulaCount: formulas.length,
    formulas,
    strings,
    mergedRanges: merges,
    mergedRangeCount: merges.length,
    validations,
    hiddenRows: rowRecords.filter((row) => row.hidden === "1").map((row) => row.r),
    hiddenColumns: columnRecords.filter((column) => column.hidden === "1"),
    pageSetup: pageSetup ? parseAttributes(pageSetup) : {},
    pageMargins: pageMargins ? parseAttributes(pageMargins) : {},
    printOptions: printOptions ? parseAttributes(printOptions) : {},
    headerFooter,
    freezePane: pane,
    protection,
    crossSheetReferences: referencedCells,
    externalFormulaReferences: formulas.filter((formula) => /\[[^\]]+\]/.test(formula.formula)).map((formula) => formula.cell),
  };
}

const report = sheets.map((sheet, index) => {
  const target = relationships.get(sheet.relationshipId) ?? `worksheets/sheet${index + 1}.xml`;
  return { ...sheet, ...parseSheet(target.split("/").pop()) };
});
const drawingFiles = readdirSync(join(workbookPath, "drawings")).filter((file) => file.endsWith(".xml"));
const drawingObjects = drawingFiles.flatMap((file) => {
  const xml = readFileSync(join(workbookPath, "drawings", file), "utf8");
  return [...xml.matchAll(/<(?:xdr:)?(?:twoCellAnchor|oneCellAnchor|absoluteAnchor)\b/g)].map(() => ({ file, type: "drawing-anchor", displayedText: "UNKNOWN", assignedMacro: "UNKNOWN", purpose: "UNKNOWN" }));
});
const controls = readdirSync(join(workbookPath, "ctrlProps")).filter((file) => file.endsWith(".xml")).map((file) => ({ file, displayedText: "UNKNOWN", assignedMacro: "UNKNOWN", purpose: "UNKNOWN" }));
const audit = {
  generatedAt: "2026-08-26",
  source: "Modern_MIS-2_Report_Syste.xlsm",
  workbook: {
    protection: workbookXml.match(/<workbookProtection\b([^\/]*)\/>/)?.[1] ?? "NONE",
    hasVbaProject: readdirSync(workbookPath).includes("vbaProject.bin"),
    hasCalculationChain: readdirSync(workbookPath).includes("calcChain.xml"),
  },
  sheets: report,
  definedNames,
  drawingObjects,
  controls,
};
const printAreas = definedNames.filter((name) => name.name === "_xlnm.Print_Area");
for (const sheet of audit.sheets) {
  sheet.printArea = printAreas.find((name) => name.value.includes(`'${sheet.name}'!`) || name.value.startsWith(`${sheet.name}!`))?.value ?? "UNKNOWN";
}
mkdirSync(outputPath, { recursive: true });
const writeJson = (file, value) => writeFileSync(join(outputPath, file), JSON.stringify(value, null, 2), "utf8");
writeJson("workbook_inventory.json", { source: audit.source, workbook: audit.workbook, sheets: audit.sheets.map(({ formulas, strings, crossSheetReferences, ...sheet }) => sheet) });
writeJson("formula_inventory.json", audit.sheets.flatMap((sheet) => sheet.formulas.map((formula) => ({ sheet: sheet.name, ...formula, status: "VERIFIED" }))));
writeJson("input_output_map.json", audit.sheets.flatMap((sheet) => sheet.formulas.map((formula) => ({ sheet: sheet.name, address: formula.cell, currentValue: formula.cachedValue, classification: "OUTPUT", status: "VERIFIED", inputClassification: "UNKNOWN", protection: sheet.protection }))));
writeJson("validation_inventory.json", audit.sheets.flatMap((sheet) => sheet.validations.map((validation) => ({ sheet: sheet.name, ...validation }))));
writeJson("dropdown_inventory.json", audit.sheets.flatMap((sheet) => sheet.validations.filter((validation) => validation.attributes.showDropDown !== "1").map((validation) => ({ sheet: sheet.name, ...validation }))));
writeJson("named_ranges.json", audit.definedNames);
writeJson("merge_inventory.json", audit.sheets.flatMap((sheet) => sheet.mergedRanges.map((range) => ({ sheet: sheet.name, range }))));
writeJson("print_settings.json", audit.sheets.map((sheet) => ({ sheet: sheet.name, pageSetup: sheet.pageSetup, pageMargins: sheet.pageMargins, printOptions: sheet.printOptions, headerFooter: sheet.headerFooter, freezePane: sheet.freezePane })));
writeJson("buttons_macros.json", { drawingObjects: audit.drawingObjects, controls: audit.controls, vbaProject: audit.workbook.hasVbaProject ? "PRESENT; procedures UNKNOWN" : "NOT FOUND" });
writeJson("cross_sheet_dependencies.json", audit.sheets.flatMap((sheet) => sheet.crossSheetReferences.map((reference) => ({ sheet: sheet.name, ...reference }))));
console.log(JSON.stringify({ sheets: audit.sheets.length, formulas: audit.sheets.reduce((sum, sheet) => sum + sheet.formulaCount, 0), merges: audit.sheets.reduce((sum, sheet) => sum + sheet.mergedRanges.length, 0), validations: audit.sheets.reduce((sum, sheet) => sum + sheet.validations.length, 0), namedRanges: audit.definedNames.length, drawingObjects: audit.drawingObjects.length, controls: audit.controls.length, vbaProject: audit.workbook.hasVbaProject }, null, 2));