import { describe, expect, it } from "vitest";
import {
  FormulaError,
  compareToKnownExcelResults,
  documentedFormulaIds,
  evaluateDocumentedFormula,
  refuseUndocumentedFormula,
} from "../../src/formulas/index.ts";

describe("calculation engine", () => {
  it("exposes only documented and audited formula ids", () => {
    expect(documentedFormulaIds()).toEqual([
      "CF-001",
      "MC-OPENING",
      "MC-STATUS",
      "MC-AUTO-FLOW",
    ]);
  });

  it("refuses undocumented Excel-like formulas instead of inventing them", () => {
    for (const formulaId of [
      "P1!B5",
      "SUM(A1:A10)",
      "=C5+D5",
      "Report-P1:total",
    ]) {
      try {
        refuseUndocumentedFormula(formulaId);
        expect.unreachable();
      } catch (error) {
        expect(error).toMatchObject({
          name: "FormulaError",
          code: "FORMULA_UNKNOWN",
        } satisfies Partial<FormulaError>);
      }
    }
  });

  it("does not evaluate an invented formula id", () => {
    expect(() =>
      evaluateDocumentedFormula({
        formulaId: "SUM-INVENTED" as "CF-001",
        input: {
          unionId: "union-1",
          fromYear: 2026,
          fromMonth: 7,
          toYear: 2026,
          toMonth: 8,
          previousClosing: "1",
        },
      }),
    ).toThrowError(FormulaError);
  });

  it("evaluates the audited MONTHLY_CONTROL formulas", () => {
    expect(evaluateDocumentedFormula({
      formulaId: "MC-OPENING",
      input: { previousClosing: 0 },
    })).toMatchObject({ output: 0 });
    expect(evaluateDocumentedFormula({
      formulaId: "MC-STATUS",
      input: { currentClosing: "" },
    })).toMatchObject({ output: "OPEN" });
    expect(evaluateDocumentedFormula({
      formulaId: "MC-AUTO-FLOW",
      input: { currentOpening: 0 },
    })).toMatchObject({ output: "AUTO" });
  });
});

describe("compare software output against known Excel results", () => {
  it("does not fabricate an Excel value for CF-001", () => {
    const comparison = compareToKnownExcelResults("CF-001", "100");
    expect(comparison.status).toBe("unavailable");
    expect(comparison.knownExcelResult).toBe("UNKNOWN");
    expect(comparison.softwareOutput).toBe("100");
    expect(comparison.reason).toMatch(/UNKNOWN/);
  });

  it("attaches the same unavailable Excel comparison to engine output", () => {
    const result = evaluateDocumentedFormula({
      formulaId: "CF-001",
      input: {
        unionId: "union-1",
        fromYear: 2026,
        fromMonth: 7,
        toYear: 2026,
        toMonth: 8,
        previousClosing: "100",
      },
    });
    expect(result.excelComparison.status).toBe("unavailable");
    expect(result.excelComparison.knownExcelResult).toBe("UNKNOWN");
    expect(result.excelComparison.softwareOutput).toBe("100");
  });

  it("refuses Excel comparison for a formula the specification does not document", () => {
    try {
      compareToKnownExcelResults("Report-P1!A1", 55);
      expect.unreachable();
    } catch (error) {
      expect(error).toMatchObject({
        name: "FormulaError",
        code: "FORMULA_UNKNOWN",
      } satisfies Partial<FormulaError>);
    }
  });
});
