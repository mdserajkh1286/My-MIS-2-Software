export type FormulaErrorCode =
  | "FORMULA_UNKNOWN"
  | "VALIDATION"
  | "OVERWRITE_PROTECTED"
  | "EXCEL_RESULT_UNKNOWN";

export class FormulaError extends Error {
  readonly code: FormulaErrorCode;

  constructor(code: FormulaErrorCode, message: string) {
    super(message);
    this.name = "FormulaError";
    this.code = code;
  }
}
