import { FormulaError } from "./errors.ts";

export function assertMonth(month: number, label: string): void {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new FormulaError("VALIDATION", `${label} must be an integer 1-12`);
  }
}

export function assertYear(year: number, label: string): void {
  if (!Number.isInteger(year)) {
    throw new FormulaError("VALIDATION", `${label} must be an integer`);
  }
}

export function nextCalendarMonth(
  year: number,
  month: number,
): { year: number; month: number } {
  assertYear(year, "Year");
  assertMonth(month, "Month");
  if (month === 12) {
    return { year: year + 1, month: 1 };
  }
  return { year, month: month + 1 };
}

export function isNextCalendarMonth(
  fromYear: number,
  fromMonth: number,
  toYear: number,
  toMonth: number,
): boolean {
  const next = nextCalendarMonth(fromYear, fromMonth);
  return next.year === toYear && next.month === toMonth;
}
