import { describe, expect, it } from "vitest";
import {
  auditedReportSheets,
  getReportTemplate,
  listReportTemplates,
} from "../../src/reports/index.ts";

describe("audited report templates", () => {
  it("exposes each P1-P10 template with its audited workbook sheet mapping", () => {
    const reports = listReportTemplates();
    expect(reports).toHaveLength(10);
    expect(reports.map((report) => report.id)).toEqual([
      "P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10",
    ]);
    expect(reports.map((report) => report.workbookSheet)).toEqual([
      "Report-P1", "Report-P2", "report-P3", "Report-P4", "Sheet5",
      "Sheet6", "Sheet7", "Repoprt-P8", "Report-P9", "Report-P10",
    ]);
    expect(auditedReportSheets()).toHaveLength(10);
  });

  it("returns deterministic audited template metadata and rejects unknown reports", () => {
    const p1 = getReportTemplate("P1");
    expect(p1).toMatchObject({ id: "P1", name: "Report-P1", workbookSheet: "Report-P1", printArea: "A1:AN22", formulaCount: 121 });
    expect(getReportTemplate("P11")).toBeNull();
  });
});
