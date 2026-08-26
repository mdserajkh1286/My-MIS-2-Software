import { describe, expect, it } from "vitest";
import {
  FormulaError,
  applyCarryForward,
  evaluateDocumentedFormula,
} from "../../src/formulas/index.ts";

const julyToAugust = {
  unionId: "union-1",
  fromYear: 2026,
  fromMonth: 7,
  toYear: 2026,
  toMonth: 8,
  previousClosing: "100",
};

describe("CF-001 Previous Month Closing → Next Month Opening", () => {
  it("sets August opening to July closing", () => {
    const result = applyCarryForward(julyToAugust);
    expect(result.formulaId).toBe("CF-001");
    expect(result.unionId).toBe("union-1");
    expect(result.fromMonth).toBe(7);
    expect(result.toMonth).toBe(8);
    expect(result.previousClosing).toBe("100");
    expect(result.opening).toBe("100");
  });

  it("passes through a missing previous closing without inventing a total", () => {
    const result = applyCarryForward({
      ...julyToAugust,
      previousClosing: null,
    });
    expect(result.opening).toBeNull();
  });

  it("carries December closing into January of the next year", () => {
    const result = applyCarryForward({
      unionId: "union-1",
      fromYear: 2026,
      fromMonth: 12,
      toYear: 2027,
      toMonth: 1,
      previousClosing: "closing-dec",
    });
    expect(result.opening).toBe("closing-dec");
  });

  it("is union-specific: output union matches the input union only", () => {
    const a = applyCarryForward({ ...julyToAugust, unionId: "union-a", previousClosing: "1" });
    const b = applyCarryForward({ ...julyToAugust, unionId: "union-b", previousClosing: "2" });
    expect(a.unionId).toBe("union-a");
    expect(a.opening).toBe("1");
    expect(b.unionId).toBe("union-b");
    expect(b.opening).toBe("2");
  });

  it("rejects a current month that is not the next calendar month", () => {
    expect(() =>
      applyCarryForward({
        ...julyToAugust,
        toMonth: 9,
      }),
    ).toThrowError(FormulaError);
    expect(() =>
      applyCarryForward({
        ...julyToAugust,
        toMonth: 9,
      }),
    ).toThrow(/next calendar month/);
  });

  it("rejects an empty union", () => {
    try {
      applyCarryForward({ ...julyToAugust, unionId: "" });
      expect.unreachable();
    } catch (error) {
      expect(error).toMatchObject({
        name: "FormulaError",
        code: "VALIDATION",
      } satisfies Partial<FormulaError>);
    }
  });

  it("refuses to overwrite an existing opening that does not match previous closing", () => {
    try {
      applyCarryForward({
        ...julyToAugust,
        existingOpening: "999",
      });
      expect.unreachable();
    } catch (error) {
      expect(error).toMatchObject({
        name: "FormulaError",
        code: "OVERWRITE_PROTECTED",
      } satisfies Partial<FormulaError>);
    }
  });

  it("allows a repeat when opening already equals previous closing", () => {
    const result = applyCarryForward({
      ...julyToAugust,
      existingOpening: "100",
    });
    expect(result.opening).toBe("100");
  });

  it("runs through the engine with the documented formula id", () => {
    const result = evaluateDocumentedFormula({
      formulaId: "CF-001",
      input: julyToAugust,
    });
    expect(result.opening).toBe("100");
  });
});
