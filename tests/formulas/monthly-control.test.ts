import { describe, expect, it } from "vitest";
import {
  calculateCurrentOpening,
  calculateMonthlyAutoFlow,
  calculateMonthlyStatus,
} from "../../src/formulas/index.ts";

describe("verified MONTHLY_CONTROL formula behavior", () => {
  it("copies Previous Closing to Current Opening without changing the value", () => {
    expect(calculateCurrentOpening(100)).toBe(100);
    expect(calculateCurrentOpening(null)).toBeNull();
    expect(calculateCurrentOpening(0)).toBe(0);
    expect(calculateCurrentOpening("closing")).toBe("closing");
  });

  it("reports OPEN only for an empty Current Closing", () => {
    expect(calculateMonthlyStatus(null)).toBe("OPEN");
    expect(calculateMonthlyStatus(undefined)).toBe("OPEN");
    expect(calculateMonthlyStatus("")).toBe("OPEN");
    expect(calculateMonthlyStatus(0)).toBe("SAVED");
    expect(calculateMonthlyStatus("closing")).toBe("SAVED");
  });

  it("reports AUTO only for numeric zero Current Opening", () => {
    expect(calculateMonthlyAutoFlow(0)).toBe("AUTO");
    expect(calculateMonthlyAutoFlow("0")).toBe("CHECK");
    expect(calculateMonthlyAutoFlow(null)).toBe("CHECK");
    expect(calculateMonthlyAutoFlow(1)).toBe("CHECK");
  });
});