# VBA and Control Behavior Findings

**Audit date:** 2026-08-26  
**Source:** `Modern_MIS-2_Report_Syste.xlsm`  
**Mode:** read-only OOXML/VML inspection and non-executing byte/string inspection. The workbook was not opened in Excel, and no VBA, macro, ActiveX control, or workbook action was executed.

## Verified findings

- The workbook contains `xl/vbaProject.bin` (241,152 bytes; SHA-256 `8F6F0CD677AA41DD898AEE3F6B59728D5648D8D792B4EE31A209A32D29010B15`).
- The package contains two drawing parts and two VML drawing parts. There are nine drawing button objects total: five on `CONTROL_PANEL` and four on `Report-P1`.
- All nine controls are form buttons. Each `ctrlProp` has `objectType="Button"` and `lockText="1"`.
- The worksheet control records and VML records assign nine non-empty macros. The assignments are `DataEntryMode`, `LayoutEditMode`, `SaveSystem`, `LockAllMode`, and `PDFCurrentReport`; the first, second, fourth, and fifth appear on both sheets, while `SaveSystem` appears only on `CONTROL_PANEL`.
- The drawing shape `macro` attributes are empty. This does not contradict the assignments: the authoritative non-empty values are in worksheet `<controlPr macro="...">` and VML `<x:FmlaMacro>` records.
- Safe printable strings in `vbaProject.bin` include `VBAProject`, `Module1` through `Module5`, `UnionReportSystem`, and `Workbook_Open`. They also include identifiers consistent with `OpenNextMonth`, `FinalizeMonth`, `SyncMonthlyControl`, `SaveReport`, `SaveReportSystem`, `PrintAllReportsAndProjections`, `PrintCurrentReport`, and `ExportCurrentReportPDF`.
- Safe printable strings include the messages `Opening from previous closing`, `Next month opened. Previous Closing has been carried to Opening.`, `Closing for current month`, `Finalize this union for the current month?`, `Month finalized and workbook saved.`, and `Printed: 10 Reports + 2 Projections = 12 pages.`

## Requested behavior correlation

| Topic | Finding | Status |
| --- | --- | --- |
| Opening | `OpenNextMonth` and opening-from-previous-closing message strings are present. | VERIFIED string evidence; runtime operation UNKNOWN |
| Closing | `Closing for current month` and close-related identifiers are present. | VERIFIED string evidence; exact close implementation UNKNOWN |
| Previous Closing | The exact carry-forward message is present. | VERIFIED string evidence; source/target cells and algorithm UNKNOWN |
| Current Opening | `OpenNextMonth` is present and is semantically consistent with current opening initialization. | INFERRED; exact cell mutation UNKNOWN |
| Current Closing | `Closing for current month` is present. | VERIFIED string evidence; exact cell mutation UNKNOWN |
| Save | `SaveSystem`, `SaveReport`, and `SaveReportSystem` are present; a SAVE form button calls `SaveSystem`. | VERIFIED assignment/string evidence; side effects UNKNOWN |
| Finalized | `FinalizeMonth`, `Finalized`, and finalization prompt/message strings are present. | VERIFIED string evidence; finalization rules UNKNOWN |
| Monthly control | `MONTHLY_CONTROL` and `SyncMonthlyControl` are present. Existing sheet formulas also expose OPEN/SAVED and AUTO/CHECK labels. | VERIFIED presence; synchronization algorithm UNKNOWN |
| Carry-forward | The workbook contains explicit previous-closing-to-opening message text and `OpenNextMonth`. | VERIFIED evidence of intended behavior; exact implementation UNKNOWN |
| Report generation | `PrintAllReportsAndProjections`, `PrintCurrentReport`, and PDF identifiers are present; the string inventory says 10 reports plus 2 projections. | VERIFIED string evidence; generation/rendering algorithm UNKNOWN |

## CF-001 assessment

**Conclusion: CF-001 cannot now be considered Excel-equivalent.**

- **VERIFIED:** the workbook contains stronger evidence than before that a monthly workflow includes opening the next month and carrying previous closing into opening.
- **INFERRED:** `OpenNextMonth` likely implements or coordinates the carry-forward behavior represented by CF-001, and `SyncMonthlyControl` likely updates the monthly control sheet.
- **UNKNOWN:** the exact source and destination cells, union/month keys, handling of finalized periods, validation/error paths, overwrite rules, and whether the VBA action matches the implemented CF-001 for every valid and invalid input.

The control/VBA structure therefore supports the *existence and intent* of CF-001 but does not prove formula or behavioral equivalence. No application code or formula was changed.

## Unresolved unknowns

- Exact VBA module ownership and complete procedure declaration boundaries.
- Complete decompressed VBA source, signatures, call graph, and branch behavior.
- Exact cells/ranges read and written by opening, closing, finalization, save, and monthly synchronization procedures.
- Whether controls on other sheets are absent or represented through a different object technology; the discovered package has no additional drawing/control relationship records beyond the nine listed here.
- Runtime prompts, protection transitions, workbook save timing, PDF output paths, and failure behavior.

## Safest next development task

Add a workbook-independent monthly workflow test fixture derived only from verified evidence: model a period transition with explicit previous-closing and current-opening fields, then keep the expected cell/range mapping marked `UNKNOWN` until a non-executing VBA source extraction or a separately authorized Excel observation supplies it. Do not implement additional Excel-like formulas from the recovered names alone.