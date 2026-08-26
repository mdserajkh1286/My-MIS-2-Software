# Excel Behavior Correlation Audit

**Source workbook:** `Modern_MIS-2_Report_Syste.xlsm`

**Audit date:** 2026-08-26

**Scope:** Second, read-only correlation investigation using the staged Open XML workbook parts, the prior Excel audit artifacts, and the existing report metadata. No macros were executed, no VBA binary was modified, and no implementation file was changed.

## 1. Executive Summary

The workbook package exposes more behavior metadata than the first inventory established:

- Controls are attached to exactly two worksheets: `CONTROL_PANEL` (`sheet5.xml`) and `Report-P1` (`sheet6.xml`).
- There are 9 form controls, all declared as `objectType="Button"`, with exact control names, shape IDs, and macro assignment strings available in worksheet XML.
- `drawing1.xml` belongs to `CONTROL_PANEL`; `drawing2.xml` belongs to `Report-P1`. Each has a matching legacy VML drawing and control-property relationships.
- `vbaProject.bin` is present. Safe printable-string inspection exposes `ThisWorkbook`, `Module1` through `Module5`, and a readable `Workbook_Open` procedure name. VBA procedure bodies were not executed or decompiled.
- `MONTHLY_CONTROL` has an exact cell-level header map and 14 union rows. Its 42 formulas are direct same-row references and status/auto-flow formulas. No direct formula was found that references a prior worksheet/month closing value and writes a next-month opening value.
- The workbook has 18 sheets, while the logical report flow labels P1-P10. The workbook uses genuine name variants (`report-P3`, `Repoprt-P8`) and placeholder-looking names (`Sheet5`, `Sheet6`, `Sheet7`) that are structurally mapped to P5-P7 by print-area/order evidence but are not renamed or behaviorally proven.
- Formula risk classification covers all 836 formulas: 126 business-critical/calendar formulas, 84 remaining cross-sheet formulas, and 626 same-sheet calculation/presentation formulas.

**Verdict: MORE EXCEL INVESTIGATION REQUIRED.**

The workbook contains enough verified structure to proceed with a specification review, but not enough verified behavior to declare the Excel audit behaviorally complete or to claim that software `CF-001` is Excel-equivalent.

## 2. VBA/Control/Buttons Findings

### Worksheet ownership and relationships

Controls occur on only these worksheets:

| Worksheet | XML part | Drawing | Legacy VML | Control-property parts | Printer relationship |
|---|---|---|---|---:|---|
| `CONTROL_PANEL` | `sheet5.xml` | `../drawings/drawing1.xml` | `../drawings/vmlDrawing1.vml` | `ctrlProp1.xml` through `ctrlProp5.xml` | `printerSettings2.bin` |
| `Report-P1` | `sheet6.xml` | `../drawings/drawing2.xml` | `../drawings/vmlDrawing2.vml` | `ctrlProp6.xml` through `ctrlProp9.xml` | `printerSettings3.bin` |

The worksheet relationships map control `r:id` values to control-property parts. Drawing shape IDs match the worksheet control `shapeId` values and VML shape IDs:

| Worksheet | Object name | Shape ID | Control type | Assigned macro metadata | Anchor start/end (OOXML zero-based) |
|---|---|---:|---|---|---|
| `CONTROL_PANEL` | `Button 5` | `5125` | Button | `[0]!DataEntryMode` | col 4,row 17 -> col 5,row 19 |
| `CONTROL_PANEL` | `Button 6` | `5126` | Button | `[0]!LayoutEditMode` | col 4,row 20 -> col 5,row 21 |
| `CONTROL_PANEL` | `Button 7` | `5127` | Button | `[0]!SaveSystem` | col 4,row 23 -> col 5,row 24 |
| `CONTROL_PANEL` | `Button 10` | `5130` | Button | `[0]!LockAllMode` | col 5,row 16 -> col 7,row 19 |
| `CONTROL_PANEL` | `Button 11` | `5131` | Button | `[0]!PDFCurrentReport` | col 6,row 21 -> col 7,row 23 |
| `Report-P1` | `Button 2` | `10242` | Button | `[0]!DataEntryMode` | col 1,row 24 -> col 4,row 25 |
| `Report-P1` | `Button 4` | `10244` | Button | `[0]!LayoutEditMode` | col 5,row 24 -> col 8,row 26 |
| `Report-P1` | `Button 6` | `10246` | Button | `[0]!LockAllMode` | col 9,row 23 -> col 13,row 26 |
| `Report-P1` | `Button 8` | `10248` | Button | `[0]!PDFCurrentReport` | col 14,row 24 -> col 17,row 26 |

The anchor coordinates above are recorded exactly as OOXML values. Displayed button captions were not recoverable from the inspected drawing/control XML and are therefore `UNKNOWN`.

Each of the 9 `ctrlProp*.xml` parts declares:

```xml
<formControlPr objectType="Button" lockText="1" />
```

The drawing shape records also expose `name="Button N"` and `hidden="1"`. The worksheet control records expose the exact macro assignment metadata listed above. The drawing-level `macro` attributes are empty, so the actionable assignment is present in the worksheet control XML rather than the drawing shape XML.

### VBA package metadata

Safe package inspection verified:

- `xl/vbaProject.bin` is present.
- VBA project identifiers include `ThisWorkbook`, `Module1`, `Module2`, `Module3`, `Module4`, and `Module5`.
- The binary contains readable metadata/string evidence for `Workbook_Open` in `ThisWorkbook`.
- Safe printable strings expose references to `LOGIN`, `USERS`, `UnionReportSystem`, and credential-related strings.

The following are not verified:

- Complete procedure list for every module
- Procedure bodies
- Whether each assigned macro exists and is callable
- Macro behavior, side effects, security checks, or workbook state changes
- The module containing each assigned procedure

No VBA code was executed, enabled, modified, or decompiled.

## 3. MONTHLY_CONTROL Cell-Level Map

Worksheet: `MONTHLY_CONTROL` (`sheet4.xml`)

### Header row

| Cell | Exact displayed label |
|---|---|
| `A5` | `Union` |
| `B5` | `Year` |
| `C5` | `Previous Month` |
| `D5` | `Previous Closing` |
| `E5` | `Current Month` |
| `F5` | `Current Opening` |
| `G5` | `Current Closing` |
| `H5` | `Status` |
| `I5` | `Auto Flow` |

### Data rows

Rows `6:19` contain 14 union records:

- `A6:A19`: `Union-1` through `Union-14`
- `B6:B19`: numeric value `2026`
- `C6:C19`: `July`
- `D6:D19`: numeric cached value `0`
- `E6:E19`: `August`
- `F6:F19`: formula results `0`
- `G6:G19`: numeric value `0`
- `H6:H19`: formula results `SAVED`
- `I6:I19`: formula results `AUTO`

### Exact formulas

The first row contains the shared-formula masters; the remaining rows use the same shared formula groups:

| Cell/range | Exact formula pattern | Cached result in inspected data |
|---|---|---|
| `F6:F19` | `D6` through `D19` | `0` for each inspected row |
| `H6:H19` | `IF(G6="","OPEN","SAVED")` through the corresponding row | `SAVED` for each inspected row |
| `I6:I19` | `IF(F6=0,"AUTO","CHECK")` through the corresponding row | `AUTO` for each inspected row |

The field relationships are therefore directly verified at the cell level: `Current Opening` cells `F6:F19` refer to same-row `Previous Closing` cells `D6:D19`; status depends on same-row `Current Closing`; auto-flow depends on same-row `Current Opening`.

## 4. Opening/Closing/Carry-Forward Findings

### Verified workbook relationships

The workbook verifies a same-row relationship:

```text
MONTHLY_CONTROL!F6:F19 = MONTHLY_CONTROL!D6:D19
```

Thus, in the inspected workbook state, `Current Opening` is populated from `Previous Closing` on the same row. `H6:H19` reports `OPEN` or `SAVED` based on `G6:G19`, and `I6:I19` reports `AUTO` or `CHECK` based on `F6:F19`.

### Not verified

The following was not found in the extracted formula inventory:

- A formula referencing `Previous Month` as a lookup key
- A formula referencing another month row or another worksheet to select the prior period
- A direct formula explicitly implementing `Previous Month Closing -> Current Opening` across records
- A direct formula explicitly implementing `Current Closing -> Next Month Opening`

The workbook may use macros or a workflow outside the extracted formula text to populate the row values. The control metadata assigns `DataEntryMode`, `SaveSystem`, and `LockAllMode` procedures to buttons, but their bodies and relationships to monthly carry-forward remain `UNKNOWN`.

**CF-001 conclusion:** The software `CF-001` rule should **not** currently be considered Excel-equivalent. The workbook confirms same-row `F = D` formulas in the inspected state, but the period-to-period selection and any macro-driven propagation are not verified.

## 5. Report Sheet Mapping

### Workbook sheet identity

The workbook contains these report/projection-related sheets:

| Workbook sheet | Evidence-based logical mapping | Formula cells | Mapping status |
|---|---|---:|---|
| `Report-P1` | P1 | 121 | Verified name and P1 control-panel label |
| `Report-P2` | P2 | 167 | Verified name and P2 control-panel label |
| `report-P3` | P3 | 58 | Lowercase `r` is the genuine workbook name; P3 logical mapping is verified by control-panel label/order |
| `Report-P4` | P4 | 25 | Verified name and P4 control-panel label |
| `Sheet5` | P5 candidate | 0 | Structural/order/print-area mapping; actual semantic identity not proven |
| `Sheet6` | P6 candidate | 0 | Structural/order/print-area mapping; actual semantic identity not proven |
| `Sheet7` | P7 candidate | 43 | Structural/order/print-area mapping; actual semantic identity not proven |
| `Repoprt-P8` | P8 candidate | 69 | Typographical workbook name; P8 logical mapping is supported by order/print area |
| `Report-P9` | P9 | 92 | Verified name and P9 control-panel label |
| `Report-P10` | P10 | 92 | Verified name and P10 control-panel label |
| `Projection-1` | Projection-1 | 84 | Verified workbook name and formulas |
| `Projection-2` | Projection-2 | 43 | Verified workbook name and formulas |

The control panel labels `Report-P1` through `Report-P10` in `E7:E16` and the corresponding page labels in `B7:B16` establish the logical ten-report sequence. The defined print areas establish the same ordered P5/P6/P7 slots:

- `Sheet5!$A$1:$AK$100`
- `Sheet6!$A$1:$AF$100`
- `Sheet7!$A$1:$AS$101`

This is strong mapping evidence, but `Sheet5`/`Sheet6`/`Sheet7` remain genuine workbook names, not confirmed aliases, until their captions or VBA references are correlated.

### Formula and dependency scope

Formula-bearing report/projection sheets are:

- `Report-P1`, `Report-P2`, `report-P3`, `Report-P4`, `Sheet7`, `Repoprt-P8`, `Report-P9`, `Report-P10`, `Projection-2`, and `Projection-1`.
- `Sheet5` and `Sheet6` contain no extracted formulas.

Cross-sheet dependencies total 187 reference occurrences across these groups:

| Source | Target | Occurrences |
|---|---|---:|
| `Report-P2` | `Report-P1` | 40 |
| `Report-P2` | `Report-P2` | 44 |
| `report-P3` | `Sheet5` | 5 |
| `Sheet7` | `report-P3` | 6 |
| `Projection-2` | `Report-P2` | 40 |
| `Projection-1` | `Report-P1` | 16 |
| `Projection-1` | `Repoprt-P8` | 18 |
| `Projection-1` | `Report-P10` | 6 |
| `Projection-1` | `Report-P9` | 6 |
| `Projection-1` | `Report-P2` | 6 |

The earlier audit's normalized template metadata calls the logical sheets P1-P10 and uses normalized names/print areas. That metadata does not resolve whether the workbook's spelling variants are intentional legacy names or errors.

## 6. Formula Risk Classification

The following mutually exclusive classification covers all **836** extracted formula cells. Classification is based on exact formula text and worksheet role; it is a review-priority classification, not an implementation decision.

| Category | Definition used in this audit | Formula cells |
|---|---|---:|
| A | Clearly business-critical: all `MONTHLY_CONTROL` formulas plus formulas containing `SUMIFS`, `EOMONTH`, or `TODAY` | 126 |
| B | Cross-sheet dependency: remaining formulas containing a worksheet reference (`!`) | 84 |
| C | Same-sheet calculation/presentation formulas: remaining local expressions and aggregates | 626 |
| D | Likely helper/formula-support: pure direct-reference formulas outside A | 0 |
| E | Cannot determine from extracted formula text | 0 |
| **Total** |  | **836** |

Category A hotspots:

- `Report-P1`: 37 formulas using date-driven `SUMIFS`/`EOMONTH`/`TODAY` logic
- `Report-P2`: 42 such formulas
- `report-P3`: 5 such formulas
- `MONTHLY_CONTROL`: 42 formulas, including the control-state formulas

Category B hotspots:

- `Report-P2`: 18 formula cells with cross-sheet references
- `report-P3`: 5
- `Sheet7`: 6
- `Projection-2`: 20
- `Projection-1`: 40

Highest-risk formulas for manual verification are:

1. Date-driven `SUMIFS(...EOMONTH(TODAY(),...))` formulas in `Report-P1`, `Report-P2`, and `report-P3`, because their results depend on the current date and source-column semantics.
2. `Report-P2` formulas that reference both `Report-P1` and same-sheet cells.
3. `Projection-1` formulas referencing `Report-P1`, `Report-P2`, `Repoprt-P8`, `Report-P9`, and `Report-P10`.
4. `Projection-2` formulas referencing `Report-P2`.
5. `report-P3` and `Sheet7` formulas that cross-reference `Sheet5`/`report-P3`, because the placeholder/name mapping is unresolved.
6. `MONTHLY_CONTROL!F6:F19`, because they are the only verified opening/previous-closing relationship and must be correlated with macro behavior before accepting CF-001 equivalence.

The exact formula text and cached values remain in [docs/excel-audit/formula_inventory.json](excel-audit/formula_inventory.json).

## 7. Print/Protection Findings

### Print areas and page setup

The workbook has 12 exact `_xlnm.Print_Area` defined names, covering the report/projection and placeholder sheets. The report/projection sheets use raw `paperSize="9"`; the human-readable paper-size name is not asserted here.

Verified report/projection settings:

- `Report-P1`: landscape, scale `80`, margins left/right `0.7`, top/bottom `0.75`, header/footer `0.3`
- `Report-P2`: portrait, scale `44`
- `report-P3`: portrait, scale `43`
- `Report-P4`: portrait, scale `46`
- `Sheet5`: portrait, scale `45`
- `Sheet6`: portrait, scale `45`
- `Sheet7`: portrait, scale `30`
- `Repoprt-P8`: portrait, scale `46`
- `Report-P9`: portrait, scale `45`
- `Report-P10`: portrait, scale `47`
- `Projection-2`: portrait, scale `45`
- `Projection-1`: portrait, scale `31`

The report/projection sheets record horizontal and vertical centering as `1`. Report/projection sheets other than P1 use margins left/right `0.15`, top/bottom `0.2`, header/footer `0.1` in the inspected XML.

### Freeze panes and hidden content

Verified freeze panes:

- `UNION_MANAGEMENT`: `ySplit="3"`, top-left `A4`
- `ADMIN_PANEL`: `ySplit="5"`, top-left `A22`
- `MONTHLY_CONTROL`: `ySplit="5"`, top-left `A6`
- `CONTROL_PANEL`: `ySplit="6"`, top-left `A15`

`report-P3` row 6 is hidden. No hidden columns were identified. The `USERS` worksheet is workbook-hidden.

### Protection

- Workbook structure protection is present with `lockStructure="1"` and password-hash metadata.
- `Report-P1` and `Projection-1` contain sheet-protection elements with SHA-512 hash/salt/spin-count metadata and object/scenario protection flags.
- Other sheets were recorded as having no `<sheetProtection>` element by the parser.
- Exact passwords, locked/unlocked cell maps, and runtime protection behavior remain `UNKNOWN`.

The complete raw/structured print and protection records are in [docs/excel-audit/print_settings.json](excel-audit/print_settings.json) and [docs/excel-audit/workbook_inventory.json](excel-audit/workbook_inventory.json).

## 8. Resolved UNKNOWNs

The following prior unknowns are now resolved from package metadata:

- Exact worksheet ownership of all 9 controls: `CONTROL_PANEL` has 5; `Report-P1` has 4.
- Exact control type: all 9 are form-control `Button` objects.
- Exact object names and shape IDs for all 9 controls.
- Exact assigned macro metadata strings for all 9 controls.
- Drawing/VML/control-property relationship paths for both control-bearing sheets.
- Presence of workbook VBA, safe project/module identifiers, and readable `Workbook_Open` metadata.
- Exact `MONTHLY_CONTROL` header cells `A5:I5`.
- Exact monthly data row range `6:19`, 14 union records, and inspected values/formula results.
- Exact same-row formula relationship `F6:F19 = D6:D19`.
- Exact status and auto-flow formula families.
- Report/control-panel order evidence for the P1-P10 logical sequence.
- Cross-sheet dependency groups and their occurrence counts.
- Raw print scales, orientations, margins, centering, freeze panes, hidden row, hidden sheet, and structure/sheet protection presence.

## 9. Remaining UNKNOWNs

The following remain unresolved without safe Excel/VBA behavioral inspection or a more capable non-executing VBA parser:

- Full VBA module/procedure inventory and procedure bodies
- Module ownership for `DataEntryMode`, `LayoutEditMode`, `SaveSystem`, `LockAllMode`, and `PDFCurrentReport`
- Whether any assigned macro performs opening/closing or carry-forward propagation
- Displayed captions/text for the nine buttons
- Exact button locations in one-based user-facing cell notation beyond the raw OOXML anchors
- Exact semantic identity of `Sheet5`, `Sheet6`, and `Sheet7`
- Whether `report-P3` and `Repoprt-P8` are intentional legacy names or spelling errors
- Complete non-formula input/output classification
- Exact locked/unlocked cell maps and runtime protection behavior
- Formula recalculation and independent comparison of cached results
- Header/footer content, page breaks, print-title rows/columns, and fit-to-page interpretation
- Complete Bengali heading transcription where the current extraction path renders some strings incorrectly
- Exact business rule linking previous month, current month, and next month across records
- Whether macros or external Excel state affect formulas or control behavior

## 10. Evidence and File References

Primary existing audit evidence:

- [docs/EXCEL_AUDIT_REPORT.md](EXCEL_AUDIT_REPORT.md)
- [docs/excel-audit/workbook_inventory.json](excel-audit/workbook_inventory.json)
- [docs/excel-audit/formula_inventory.json](excel-audit/formula_inventory.json)
- [docs/excel-audit/input_output_map.json](excel-audit/input_output_map.json)
- [docs/excel-audit/validation_inventory.json](excel-audit/validation_inventory.json)
- [docs/excel-audit/dropdown_inventory.json](excel-audit/dropdown_inventory.json)
- [docs/excel-audit/named_ranges.json](excel-audit/named_ranges.json)
- [docs/excel-audit/merge_inventory.json](excel-audit/merge_inventory.json)
- [docs/excel-audit/print_settings.json](excel-audit/print_settings.json)
- [docs/excel-audit/buttons_macros.json](excel-audit/buttons_macros.json)
- [docs/excel-audit/cross_sheet_dependencies.json](excel-audit/cross_sheet_dependencies.json)

Specification and implementation comparison:

- [MASTER_SPECIFICATION.md](../MASTER_SPECIFICATION.md)
- [docs/FORMULA_MAPPING.md](FORMULA_MAPPING.md)
- [src/reports/templates/index.json](../src/reports/templates/index.json)
- [src/reports/templates/P1.json](../src/reports/templates/P1.json) through `P10.json`

Read-only extraction support:

- [scripts/audit-excel-workbook.mjs](../scripts/audit-excel-workbook.mjs)
- Workbook Open XML parts under the staged temporary workbook directory, including `workbook.xml`, `worksheets/sheet*.xml`, worksheet relationship files, `drawings/`, `ctrlProps/`, and `vbaProject.bin`.

## 11. Recommended Next Development Gate

**Do not begin formula or report implementation yet.** The single safest next gate is:

**Complete a non-executing VBA/control correlation review that maps each assigned macro to its module/procedure and records the exact opening/closing/carry-forward behavior, while preserving every unresolved item as `UNKNOWN`.**

This gate should not enable macros, execute VBA, or modify the workbook. It should establish whether the workbook's same-row `F = D` formulas are populated or controlled by `SaveSystem`, `DataEntryMode`, `LockAllMode`, or another procedure, and should settle the P5-P7/legacy-name mapping before specification freeze.

## Verdict

**MORE EXCEL INVESTIGATION REQUIRED**

The current evidence is sufficient to improve the specification's sheet, control, monthly-cell, dependency, and print/protection records. It is not sufficient to declare behavioral parity with Excel, approve the current `CF-001` implementation as equivalent, or move into formula/report implementation.
