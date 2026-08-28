import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CARRY_FORWARD_FORMULA,
  EXCEL_SHEET_FORMULAS,
  REPORT_TEMPLATE_MAPPINGS,
  REPORT_SHEETS,
  WORKBOOK_SHEETS,
  listDocumentedFormulas,
  listExcelSheetFormulaPlaceholders,
  workbookSheetForReport,
} from "../../src/formulas/index.ts";

const mappingPath = join(process.cwd(), "docs", "FORMULA_MAPPING.md");

describe("formula mapping", () => {
  it("registers CF-001 and the audited MONTHLY_CONTROL calculations", () => {
    const documented = listDocumentedFormulas();
    expect(documented).toHaveLength(4);
    expect(documented[0]).toEqual(CARRY_FORWARD_FORMULA);
    expect(documented.map((formula) => formula.id)).toEqual([
      "CF-001", "MC-OPENING", "MC-STATUS", "MC-AUTO-FLOW",
    ]);
    expect(CARRY_FORWARD_FORMULA.exactFormula).toBe(
      "Previous Month Closing → Next Month Opening",
    );
    expect(CARRY_FORWARD_FORMULA.cellAddress).toBe("UNKNOWN");
    expect(CARRY_FORWARD_FORMULA.knownExcelResult).toBe("UNKNOWN");
    expect(CARRY_FORWARD_FORMULA.inputCellsOrRanges).toEqual([
      "Union",
      "Year",
      "Previous Month",
      "Previous Closing",
      "Current Month",
    ]);
    expect(CARRY_FORWARD_FORMULA.outputCell).toBe("Current Opening");
  });

  it("keeps Report-P1 through Report-P10 Excel formulas UNKNOWN", () => {
    const placeholders = listExcelSheetFormulaPlaceholders();
    for (const sheet of REPORT_SHEETS) {
      const row = placeholders.find((item) => item.sheet === sheet);
      expect(row).toBeDefined();
      expect(row?.documented).toBe(false);
      expect(row?.exactFormula).toBe("UNKNOWN");
      expect(row?.cellAddress).toBe("UNKNOWN");
      expect(row?.inputCellsOrRanges).toBe("UNKNOWN");
      expect(row?.outputCell).toBe("UNKNOWN");
      expect(row?.knownExcelResult).toBe("UNKNOWN");
    }
    expect(EXCEL_SHEET_FORMULAS.some((row) => row.sheet === "Projection-1")).toBe(true);
    expect(EXCEL_SHEET_FORMULAS.some((row) => row.sheet === "Projection-2")).toBe(true);
    expect(EXCEL_SHEET_FORMULAS.some((row) => row.sheet === "Projection")).toBe(false);
  });

  it("preserves exact audited workbook names for logical reports", () => {
    expect(REPORT_TEMPLATE_MAPPINGS).toHaveLength(10);
    expect(REPORT_TEMPLATE_MAPPINGS.map((item) => item.logicalId)).toEqual(REPORT_SHEETS);
    expect(workbookSheetForReport("Report-P3")).toBe("report-P3");
    expect(workbookSheetForReport("Report-P5")).toBe("Sheet5");
    expect(workbookSheetForReport("Report-P8")).toBe("Repoprt-P8");
    expect(WORKBOOK_SHEETS).toHaveLength(18);
    expect(WORKBOOK_SHEETS).toContain("Projection-1");
    expect(WORKBOOK_SHEETS).toContain("Projection-2");
    expect(WORKBOOK_SHEETS).not.toContain("Projection");
  });

  it("keeps FORMULA_MAPPING.md aligned with the engine inventory", () => {
    const markdown = readFileSync(mappingPath, "utf8");
    expect(markdown).toContain("CF-001");
    expect(markdown).toContain("Previous Month Closing → Next Month Opening");
    expect(markdown).toContain("July Closing → August Opening");
    for (const sheet of REPORT_SHEETS) {
      expect(markdown).toContain(sheet);
    }
    expect(markdown).toContain("Do not invent");
    expect(markdown).toMatch(/Exact Excel formula list.*UNKNOWN/s);
  });
});
