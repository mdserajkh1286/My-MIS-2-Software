export { FormulaError } from "./errors.ts";
export type { FormulaErrorCode } from "./errors.ts";
export {
  CARRY_FORWARD_FORMULA,
  DOCUMENTED_FORMULAS,
  EXCEL_SHEET_FORMULAS,
  getDocumentedFormula,
  listDocumentedFormulas,
  listExcelSheetFormulaPlaceholders,
  unknownReportFormula,
} from "./mapping.ts";
export { applyCarryForward } from "./carryForward.ts";
export {
  calculateCurrentOpening,
  calculateMonthlyAutoFlow,
  calculateMonthlyStatus,
} from "./monthlyControl.ts";
export { compareToKnownExcelResults } from "./excelComparison.ts";
export {
  documentedFormulaIds,
  evaluateDocumentedFormula,
  refuseUndocumentedFormula,
} from "./engine.ts";
export type { EngineRequest, EngineResult } from "./engine.ts";
export { isNextCalendarMonth, nextCalendarMonth } from "./calendar.ts";
export {
  CARRY_FORWARD_FORMULA_ID,
  FORMULA_SOURCE,
  REPORT_TEMPLATE_MAPPINGS,
  REPORT_SHEETS,
  WORKBOOK_SHEETS,
  workbookSheetForReport,
} from "./types.ts";
export type {
  CarryForwardInput,
  CarryForwardOutput,
  ExcelCellValue,
  ExcelComparison,
  FormulaAuditRecord,
  MonthlyAutoFlow,
  MonthlyStatus,
  MonthlyValue,
  ReportSheet,
  UnknownFromSpec,
  WorkbookSheetName,
} from "./types.ts";
