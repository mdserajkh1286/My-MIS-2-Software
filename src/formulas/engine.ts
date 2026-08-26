import { applyCarryForward } from "./carryForward.ts";
import { FormulaError } from "./errors.ts";
import { getDocumentedFormula, listDocumentedFormulas } from "./mapping.ts";
import {
  CARRY_FORWARD_FORMULA_ID,
  type CarryForwardInput,
  type CarryForwardOutput,
} from "./types.ts";

export type EngineRequest =
  | { formulaId: typeof CARRY_FORWARD_FORMULA_ID; input: CarryForwardInput };

export type EngineResult = CarryForwardOutput;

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

  throw new FormulaError(
    "FORMULA_UNKNOWN",
    `Formula '${request.formulaId}' has no calculation logic because it is not documented`,
  );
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
