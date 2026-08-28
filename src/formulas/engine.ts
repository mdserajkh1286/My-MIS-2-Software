import { applyCarryForward } from "./carryForward.ts";
import { FormulaError } from "./errors.ts";
import { getDocumentedFormula, listDocumentedFormulas } from "./mapping.ts";
import {
  calculateCurrentOpening,
  calculateMonthlyAutoFlow,
  calculateMonthlyStatus,
} from "./monthlyControl.ts";
import {
  CARRY_FORWARD_FORMULA_ID,
  MONTHLY_AUTO_FLOW_FORMULA_ID,
  MONTHLY_OPENING_FORMULA_ID,
  MONTHLY_STATUS_FORMULA_ID,
  type CarryForwardInput,
  type CarryForwardOutput,
  type ExcelCellValue,
  type MonthlyAutoFlow,
  type MonthlyFormulaOutput,
  type MonthlyStatus,
  type MonthlyValue,
} from "./types.ts";
import { compareToKnownExcelResults } from "./excelComparison.ts";

export type EngineRequest =
  | { formulaId: typeof CARRY_FORWARD_FORMULA_ID; input: CarryForwardInput }
  | { formulaId: typeof MONTHLY_OPENING_FORMULA_ID; input: { previousClosing: MonthlyValue } }
  | { formulaId: typeof MONTHLY_STATUS_FORMULA_ID; input: { currentClosing: ExcelCellValue } }
  | { formulaId: typeof MONTHLY_AUTO_FLOW_FORMULA_ID; input: { currentOpening: ExcelCellValue } };

export type EngineResult =
  | CarryForwardOutput
  | MonthlyFormulaOutput<MonthlyValue>
  | MonthlyFormulaOutput<MonthlyStatus>
  | MonthlyFormulaOutput<MonthlyAutoFlow>;

export function evaluateDocumentedFormula(
  request: Extract<EngineRequest, { formulaId: typeof CARRY_FORWARD_FORMULA_ID }>,
): CarryForwardOutput;
export function evaluateDocumentedFormula(
  request: Extract<EngineRequest, { formulaId: typeof MONTHLY_OPENING_FORMULA_ID }>,
): MonthlyFormulaOutput<MonthlyValue>;
export function evaluateDocumentedFormula(
  request: Extract<EngineRequest, { formulaId: typeof MONTHLY_STATUS_FORMULA_ID }>,
): MonthlyFormulaOutput<MonthlyStatus>;
export function evaluateDocumentedFormula(
  request: Extract<EngineRequest, { formulaId: typeof MONTHLY_AUTO_FLOW_FORMULA_ID }>,
): MonthlyFormulaOutput<MonthlyAutoFlow>;
export function evaluateDocumentedFormula(request: EngineRequest): EngineResult {
  const documented = getDocumentedFormula(request.formulaId);
  if (!documented) {
    throw new FormulaError(
      "FORMULA_UNKNOWN",
      `Formula '${request.formulaId}' is not documented in MASTER_SPECIFICATION.md`,
    );
  }

  if (request.formulaId === CARRY_FORWARD_FORMULA_ID) {
    return applyCarryForward(request.input);
  }

  if (request.formulaId === MONTHLY_OPENING_FORMULA_ID) {
    const output = calculateCurrentOpening(request.input.previousClosing);
    return { formulaId: request.formulaId, output, excelComparison: compareToKnownExcelResults(request.formulaId, output) };
  }

  if (request.formulaId === MONTHLY_STATUS_FORMULA_ID) {
    const output = calculateMonthlyStatus(request.input.currentClosing);
    return { formulaId: request.formulaId, output, excelComparison: compareToKnownExcelResults(request.formulaId, output) };
  }

  if (request.formulaId === MONTHLY_AUTO_FLOW_FORMULA_ID) {
    const output = calculateMonthlyAutoFlow(request.input.currentOpening);
    return { formulaId: request.formulaId, output, excelComparison: compareToKnownExcelResults(request.formulaId, output) };
  }

  throw new FormulaError("FORMULA_UNKNOWN", "Formula request is not documented");
}

export function refuseUndocumentedFormula(formulaId: string): never {
  const documented = getDocumentedFormula(formulaId);
  if (documented) {
    throw new FormulaError(
      "VALIDATION",
      `Formula '${formulaId}' is documented; use evaluateDocumentedFormula`,
    );
  }
  throw new FormulaError(
    "FORMULA_UNKNOWN",
    `Refusing undocumented formula '${formulaId}'. MASTER_SPECIFICATION.md §5 forbids inventing formulas.`,
  );
}

export function documentedFormulaIds(): string[] {
  return listDocumentedFormulas().map((formula) => formula.id);
}
