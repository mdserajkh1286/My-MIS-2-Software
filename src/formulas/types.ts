export const FORMULA_SOURCE = "MASTER_SPECIFICATION.md" as const;

export type UnknownFromSpec = "UNKNOWN";

export type ExcelComparisonStatus = "matched" | "unavailable";

export interface ExcelComparison {
  status: ExcelComparisonStatus;
  softwareOutput: unknown;
  knownExcelResult: unknown | UnknownFromSpec;
  reason: string;
}

export interface FormulaAuditRecord {
  id: string;
  sourceSection: string;
  sheet: string;
  cellAddress: string | UnknownFromSpec;
  exactFormula: string | UnknownFromSpec;
  inputCellsOrRanges: string[] | UnknownFromSpec;
  outputCell: string | UnknownFromSpec;
  dependency: string | UnknownFromSpec;
  formulaType: string | UnknownFromSpec;
  protectionStatus: string | UnknownFromSpec;
  knownExcelResult: unknown | UnknownFromSpec;
  documented: boolean;
}

export interface CarryForwardInput {
  unionId: string;
  fromYear: number;
  fromMonth: number;
  toYear: number;
  toMonth: number;
  previousClosing: string | null;
  existingOpening?: string | null;
}

export interface CarryForwardOutput {
  formulaId: typeof CARRY_FORWARD_FORMULA_ID;
  unionId: string;
  fromYear: number;
  fromMonth: number;
  toYear: number;
  toMonth: number;
  previousClosing: string | null;
  opening: string | null;
  excelComparison: ExcelComparison;
}

export interface MonthlyFormulaOutput<T> {
  formulaId: MonthlyFormulaId;
  output: T;
  excelComparison: ExcelComparison;
}

export type MonthlyValue = string | number | null;

export type ExcelCellValue = string | number | boolean | null | undefined;

export type MonthlyStatus = "OPEN" | "SAVED";

export type MonthlyAutoFlow = "AUTO" | "CHECK";

export const CARRY_FORWARD_FORMULA_ID = "CF-001" as const;
export const MONTHLY_OPENING_FORMULA_ID = "MC-OPENING" as const;
export const MONTHLY_STATUS_FORMULA_ID = "MC-STATUS" as const;
export const MONTHLY_AUTO_FLOW_FORMULA_ID = "MC-AUTO-FLOW" as const;

export type MonthlyFormulaId =
  | typeof MONTHLY_OPENING_FORMULA_ID
  | typeof MONTHLY_STATUS_FORMULA_ID
  | typeof MONTHLY_AUTO_FLOW_FORMULA_ID;

export const REPORT_SHEETS = [
  "Report-P1",
  "Report-P2",
  "Report-P3",
  "Report-P4",
  "Report-P5",
  "Report-P6",
  "Report-P7",
  "Report-P8",
  "Report-P9",
  "Report-P10",
] as const;

export type ReportSheet = (typeof REPORT_SHEETS)[number];

export const REPORT_TEMPLATE_MAPPINGS = [
  { logicalId: "Report-P1", workbookName: "Report-P1" },
  { logicalId: "Report-P2", workbookName: "Report-P2" },
  { logicalId: "Report-P3", workbookName: "report-P3" },
  { logicalId: "Report-P4", workbookName: "Report-P4" },
  { logicalId: "Report-P5", workbookName: "Sheet5" },
  { logicalId: "Report-P6", workbookName: "Sheet6" },
  { logicalId: "Report-P7", workbookName: "Sheet7" },
  { logicalId: "Report-P8", workbookName: "Repoprt-P8" },
  { logicalId: "Report-P9", workbookName: "Report-P9" },
  { logicalId: "Report-P10", workbookName: "Report-P10" },
] as const satisfies ReadonlyArray<{
  logicalId: ReportSheet;
  workbookName: string;
}>;

export type WorkbookSheetName =
  | "LOGIN"
  | "UNION_MANAGEMENT"
  | "ADMIN_PANEL"
  | "MONTHLY_CONTROL"
  | "CONTROL_PANEL"
  | (typeof REPORT_TEMPLATE_MAPPINGS)[number]["workbookName"]
  | "Projection-2"
  | "Projection-1"
  | "USERS";

export const WORKBOOK_SHEETS = [
  "LOGIN",
  "UNION_MANAGEMENT",
  "ADMIN_PANEL",
  "MONTHLY_CONTROL",
  "CONTROL_PANEL",
  "Report-P1",
  "Report-P2",
  "report-P3",
  "Report-P4",
  "Sheet5",
  "Sheet6",
  "Sheet7",
  "Repoprt-P8",
  "Report-P9",
  "Report-P10",
  "Projection-2",
  "Projection-1",
  "USERS",
] as const satisfies ReadonlyArray<WorkbookSheetName>;

export function workbookSheetForReport(logicalId: ReportSheet): WorkbookSheetName {
  const mapping = REPORT_TEMPLATE_MAPPINGS.find((item) => item.logicalId === logicalId);
  if (!mapping) {
    throw new Error(`No workbook sheet mapping exists for '${logicalId}'`);
  }
  return mapping.workbookName;
}
