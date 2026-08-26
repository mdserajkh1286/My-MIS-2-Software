import {
  CARRY_FORWARD_FORMULA_ID,
  FORMULA_SOURCE,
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

export const DOCUMENTED_FORMULAS: FormulaAuditRecord[] = [CARRY_FORWARD_FORMULA];

export function listDocumentedFormulas(): FormulaAuditRecord[] {
  return [...DOCUMENTED_FORMULAS];
}

export function getDocumentedFormula(id: string): FormulaAuditRecord | undefined {
  return DOCUMENTED_FORMULAS.find((formula) => formula.id === id);
}

export function listExcelSheetFormulaPlaceholders(): FormulaAuditRecord[] {
  return [...EXCEL_SHEET_FORMULAS];
}
