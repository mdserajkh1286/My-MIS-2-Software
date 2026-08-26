import { getDocumentedFormula } from "./mapping.ts";
import { FormulaError } from "./errors.ts";
import type { ExcelComparison } from "./types.ts";

const UNAVAILABLE_REASON =
  "MASTER_SPECIFICATION.md §5 and §34 list the exact formula list, cell addresses, and Excel results as UNKNOWN. No fabricated Excel value is used.";

export function compareToKnownExcelResults(
  formulaId: string,
  softwareOutput: unknown,
): ExcelComparison {
  const formula = getDocumentedFormula(formulaId);
  if (!formula) {
    throw new FormulaError(
      "FORMULA_UNKNOWN",
      `No documented formula '${formulaId}' in MASTER_SPECIFICATION.md`,
    );
  }

  if (formula.knownExcelResult === "UNKNOWN") {
    return {
      status: "unavailable",
      softwareOutput,
      knownExcelResult: "UNKNOWN",
      reason: UNAVAILABLE_REASON,
    };
  }

  const matched = Object.is(softwareOutput, formula.knownExcelResult);
  return {
    status: matched ? "matched" : "unavailable",
    softwareOutput,
    knownExcelResult: formula.knownExcelResult,
    reason: matched
      ? "Software output equals the Excel result recorded from MASTER_SPECIFICATION.md"
      : "Software output differs from the Excel result recorded from MASTER_SPECIFICATION.md",
  };
}
