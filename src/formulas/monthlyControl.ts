import type {
  ExcelCellValue,
  MonthlyAutoFlow,
  MonthlyStatus,
  MonthlyValue,
} from "./types.ts";

export function calculateCurrentOpening(
  previousClosing: MonthlyValue,
): MonthlyValue {
  return previousClosing;
}

export function calculateMonthlyStatus(
  currentClosing: ExcelCellValue,
): MonthlyStatus {
  return currentClosing === null ||
    currentClosing === undefined ||
    currentClosing === ""
    ? "OPEN"
    : "SAVED";
}

export function calculateMonthlyAutoFlow(
  currentOpening: ExcelCellValue,
): MonthlyAutoFlow {
  return currentOpening === 0 ? "AUTO" : "CHECK";
}