import { compareToKnownExcelResults } from "./excelComparison.ts";
import { FormulaError } from "./errors.ts";
import { assertMonth, assertYear, isNextCalendarMonth } from "./calendar.ts";
import { CARRY_FORWARD_FORMULA_ID, type CarryForwardInput, type CarryForwardOutput } from "./types.ts";

function assertNonEmptyUnion(unionId: string): void {
  if (unionId.length === 0) {
    throw new FormulaError("VALIDATION", "Union is required");
  }
}

function sameOpening(
  existingOpening: string | null | undefined,
  previousClosing: string | null,
): boolean {
  if (existingOpening === undefined || existingOpening === null) {
    return true;
  }
  return existingOpening === previousClosing;
}

export function applyCarryForward(input: CarryForwardInput): CarryForwardOutput {
  assertNonEmptyUnion(input.unionId);
  assertYear(input.fromYear, "Previous year");
  assertYear(input.toYear, "Current year");
  assertMonth(input.fromMonth, "Previous Month");
  assertMonth(input.toMonth, "Current Month");

  if (
    !isNextCalendarMonth(
      input.fromYear,
      input.fromMonth,
      input.toYear,
      input.toMonth,
    )
  ) {
    throw new FormulaError(
      "VALIDATION",
      "Current Month must be the next calendar month after Previous Month",
    );
  }

  if (!sameOpening(input.existingOpening, input.previousClosing)) {
    throw new FormulaError(
      "OVERWRITE_PROTECTED",
      "Existing Current Opening does not match Previous Closing and will not be overwritten",
    );
  }

  const opening = input.previousClosing;
  const output: Omit<CarryForwardOutput, "excelComparison"> = {
    formulaId: CARRY_FORWARD_FORMULA_ID,
    unionId: input.unionId,
    fromYear: input.fromYear,
    fromMonth: input.fromMonth,
    toYear: input.toYear,
    toMonth: input.toMonth,
    previousClosing: input.previousClosing,
    opening,
  };

  return {
    ...output,
    excelComparison: compareToKnownExcelResults(CARRY_FORWARD_FORMULA_ID, opening),
  };
}
