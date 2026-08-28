import {
  CARRY_FORWARD_FORMULA_ID,
  FORMULA_SOURCE,
  MONTHLY_AUTO_FLOW_FORMULA_ID,
  MONTHLY_OPENING_FORMULA_ID,
  MONTHLY_STATUS_FORMULA_ID,
  REPORT_SHEETS,
  type FormulaAuditRecord,
  type UnknownFromSpec,
} from "./types.ts";

const UNKNOWN: UnknownFromSpec = "UNKNOWN";

const PROTECTION_FROM_SPEC =
  "Formula cells remain locked. Non-formula cells may be editable. MASTER_SPECIFICATION.md §6.";

export const CARRY_FORWARD_FORMULA: FormulaAuditRecord = {
  id: CARRY_FORWARD_FORMULA_ID,
  sourceSection: `${FORMULA_SOURCE} §13, §15, §32`,
  sheet: "MONTHLY_CONTROL",
  cellAddress: UNKNOWN,
  exactFormula: "Previous Month Closing → Next Month Opening",
  inputCellsOrRanges: [
    "Union",
    "Year",
    "Previous Month",
    "Previous Closing",
    "Current Month",
  ],
  outputCell: "Current Opening",
  dependency: "Previous month Current Closing becomes next month Previous Closing, then Current Opening",
  formulaType: "carry_forward",
  protectionStatus:
    "Automatic, union-specific, month-specific, relevant-field-specific, traceable, protected from accidental overwrite",
  knownExcelResult: UNKNOWN,
  documented: true,
};

export const MONTHLY_OPENING_FORMULA: FormulaAuditRecord = {
  id: MONTHLY_OPENING_FORMULA_ID,
  sourceSection: "docs/excel-audit/CF001_FINAL_BEHAVIOR.md",
  sheet: "MONTHLY_CONTROL",
  cellAddress: "F6:F19",
  exactFormula: "Drow",
  inputCellsOrRanges: ["D6:D19 (Previous Closing)"],
  outputCell: "F6:F19 (Current Opening)",
  dependency: "Same-row Previous Closing",
  formulaType: "reference",
  protectionStatus: PROTECTION_FROM_SPEC,
  knownExcelResult: "UNKNOWN",
  documented: true,
};

export const MONTHLY_STATUS_FORMULA: FormulaAuditRecord = {
  id: MONTHLY_STATUS_FORMULA_ID,
  sourceSection: "docs/excel-audit/CF001_FINAL_BEHAVIOR.md",
  sheet: "MONTHLY_CONTROL",
  cellAddress: "H6:H19",
  exactFormula: 'IF(Grow="","OPEN","SAVED")',
  inputCellsOrRanges: ["G6:G19 (Current Closing)"],
  outputCell: "H6:H19 (Status)",
  dependency: "Same-row Current Closing",
  formulaType: "conditional",
  protectionStatus: PROTECTION_FROM_SPEC,
  knownExcelResult: "UNKNOWN",
  documented: true,
};

export const MONTHLY_AUTO_FLOW_FORMULA: FormulaAuditRecord = {
  id: MONTHLY_AUTO_FLOW_FORMULA_ID,
  sourceSection: "docs/excel-audit/CF001_FINAL_BEHAVIOR.md",
  sheet: "MONTHLY_CONTROL",
  cellAddress: "I6:I19",
  exactFormula: 'IF(Frow=0,"AUTO","CHECK")',
  inputCellsOrRanges: ["F6:F19 (Current Opening)"],
  outputCell: "I6:I19 (Auto Flow)",
  dependency: "Same-row Current Opening",
  formulaType: "conditional",
  protectionStatus: PROTECTION_FROM_SPEC,
  knownExcelResult: "UNKNOWN",
  documented: true,
};

export function unknownReportFormula(sheet: string): FormulaAuditRecord {
  return {
    id: `${sheet}:UNKNOWN`,
    sourceSection: `${FORMULA_SOURCE} §5, §11, §34`,
    sheet,
    cellAddress: UNKNOWN,
    exactFormula: UNKNOWN,
    inputCellsOrRanges: UNKNOWN,
    outputCell: UNKNOWN,
    dependency: UNKNOWN,
    formulaType: UNKNOWN,
    protectionStatus: PROTECTION_FROM_SPEC,
    knownExcelResult: UNKNOWN,
    documented: false,
  };
}

export const EXCEL_SHEET_FORMULAS: FormulaAuditRecord[] = [
  unknownReportFormula("CONTROL_PANEL"),
  unknownReportFormula("USERS"),
  unknownReportFormula("MONTHLY_CONTROL"),
  ...REPORT_SHEETS.map((sheet) => unknownReportFormula(sheet)),
  unknownReportFormula("Projection-1"),
  unknownReportFormula("Projection-2"),
];

export const DOCUMENTED_FORMULAS: FormulaAuditRecord[] = [
  CARRY_FORWARD_FORMULA,
  MONTHLY_OPENING_FORMULA,
  MONTHLY_STATUS_FORMULA,
  MONTHLY_AUTO_FLOW_FORMULA,
];

export function listDocumentedFormulas(): FormulaAuditRecord[] {
  return [...DOCUMENTED_FORMULAS];
}

export function getDocumentedFormula(id: string): FormulaAuditRecord | undefined {
  return DOCUMENTED_FORMULAS.find((formula) => formula.id === id);
}

export function listExcelSheetFormulaPlaceholders(): FormulaAuditRecord[] {
  return [...EXCEL_SHEET_FORMULAS];
}
