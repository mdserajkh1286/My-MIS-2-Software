import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  REPORT_SHEETS,
  workbookSheetForReport,
  type ReportSheet,
} from "../formulas/index.ts";

const templatesDir = join(fileURLToPath(new URL("./templates", import.meta.url)));

export type ReportId = "P1" | "P2" | "P3" | "P4" | "P5" | "P6" | "P7" | "P8" | "P9" | "P10";

export interface ReportTemplateSummary {
  id: ReportId;
  name: string;
  workbookSheet: string;
  printArea: string;
  rows: number;
  cols: number;
  formulaCells: number;
}

export interface ReportTemplate extends Omit<ReportTemplateSummary, "rows" | "cols" | "formulaCells"> {
  merges: string[];
  rows: unknown[];
  cols: unknown[];
  cells: unknown[];
  formulaCount: number;
}

function parseTemplate(id: ReportId): ReportTemplate {
  const template = JSON.parse(readFileSync(join(templatesDir, `${id}.json`), "utf8")) as Omit<ReportTemplate, "workbookSheet">;
  const logicalId = `Report-${id}` as ReportSheet;
  return { ...template, workbookSheet: workbookSheetForReport(logicalId) };
}

const reportIds: ReportId[] = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10"];

export function listReportTemplates(): ReportTemplateSummary[] {
  return reportIds.map((id) => {
    const template = parseTemplate(id);
    return {
      id: template.id,
      name: template.name,
      workbookSheet: template.workbookSheet,
      printArea: template.printArea,
      rows: template.rows.length,
      cols: template.cols.length,
      formulaCells: template.formulaCount,
    };
  });
}

export function getReportTemplate(id: string): ReportTemplate | null {
  if (!reportIds.includes(id as ReportId)) return null;
  return parseTemplate(id as ReportId);
}

export function auditedReportSheets(): readonly ReportSheet[] {
  return REPORT_SHEETS;
}
