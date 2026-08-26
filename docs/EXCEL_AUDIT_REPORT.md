# Excel Audit Report

**Source workbook:** `Modern_MIS-2_Report_Syste.xlsm`

**Audit date:** 2026-08-26

**Audit method:** Read-only inspection of the workbook's Open XML parts. The workbook was available in the staged directory used by the existing inspection tooling. The audit utility is `scripts/audit-excel-workbook.mjs`; it writes only structured files under `docs/excel-audit/`.

No source code, database logic, migrations, formula-engine behavior, report rendering logic, authentication, UI, architecture document, or existing report-template JSON was modified for this audit.

## Executive Summary

The workbook contains **18 worksheets**, including 17 visible sheets and one hidden sheet. It contains **836 formula cells**, **534 merged ranges**, **5 data-validation rules**, **12 defined-name records**, **9 drawing anchors**, **9 control-property parts**, and a present `vbaProject.bin`.

The workbook is not identical to the simplified sheet list in the current specification. It contains additional login, administration, union-management, projection, and placeholder sheets. It also contains spelling/name variants such as `report-P3` and `Repoprt-P8`, and three sheets named `Sheet5`, `Sheet6`, and `Sheet7`.

The audit extracts exact formula text and cached values into `docs/excel-audit/formula_inventory.json`. Cached values are recorded as stored in the workbook; formulas were not recalculated by this audit.

## 1. Workbook Inventory

| Sheet | State | Used range | Rows | Columns | Merges | Formulas | Validations | Print area |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `LOGIN` | visible | `A1:F15` | 15 | 6 | 3 | 0 | 2 | `UNKNOWN` |
| `UNION_MANAGEMENT` | visible | `A1:F17` | 17 | 6 | 1 | 0 | 0 | `UNKNOWN` |
| `ADMIN_PANEL` | visible | `A1:H20` | 20 | 8 | 1 | 0 | 0 | `UNKNOWN` |
| `MONTHLY_CONTROL` | visible | `A1:I19` | 19 | 9 | 1 | 42 | 0 | `UNKNOWN` |
| `CONTROL_PANEL` | visible | `A1:H22` | 22 | 8 | 2 | 0 | 3 | `UNKNOWN` |
| `Report-P1` | visible | `A1:AO193` | 193 | 41 | 46 | 121 | 0 | `A1:AN22` |
| `Report-P2` | visible | `A1:AT101` | 101 | 46 | 53 | 167 | 0 | `A1:AT101` |
| `report-P3` | visible | `A1:AQ100` | 100 | 43 | 42 | 58 | 0 | `A1:AQ100` |
| `Report-P4` | visible | `A1:AG100` | 100 | 33 | 21 | 25 | 0 | `A1:AG100` |
| `Sheet5` | visible | `A1:AK100` | 100 | 37 | 26 | 0 | 0 | `A1:AK100` |
| `Sheet6` | visible | `A1:AF100` | 100 | 32 | 27 | 0 | 0 | `A1:AF100` |
| `Sheet7` | visible | `A1:AS101` | 101 | 45 | 26 | 43 | 0 | `A1:AS101` |
| `Repoprt-P8` | visible | `A1:AI101` | 101 | 35 | 70 | 69 | 0 | `A1:AI101` |
| `Report-P9` | visible | `A1:AQ100` | 100 | 43 | 84 | 92 | 0 | `A1:AQ100` |
| `Report-P10` | visible | `A1:AQ100` | 100 | 43 | 87 | 92 | 0 | `A1:AQ100` |
| `Projection-2` | visible | `A1:W100` | 100 | 23 | 29 | 43 | 0 | `A1:W100` |
| `Projection-1` | visible | `A1:AN100` | 100 | 40 | 15 | 84 | 0 | `A1:AN100` |
| `USERS` | hidden | `A1:E16` | 16 | 5 | 0 | 0 | 0 | `UNKNOWN` |

The used range is the worksheet `<dimension>` value. It is distinct from the print area where the two differ, notably `Report-P1` (`A1:AO193` used range versus `A1:AN22` print area).

`paperSize="9"` is recorded in the workbook for the report/projection sheets. This report preserves the raw OOXML code; a human-readable paper-size name is `UNKNOWN` from this inspection alone.

## 2. Important Headings and Labels

The workbook shared strings and control-sheet cells expose the following verified English labels and report/control headings:

- `LOGIN / USER ACCESS`
- `Username`
- `Password`
- `Role`
- `Union`
- `ADMIN CONTROL PANEL`
- `Current Month`
- `Finalized`
- `Last Action`
- `Union User`
- `UNION-SPECIFIC MONTHLY OPENING / CLOSING CONTROL` (the workbook also contains Bengali text associated with this heading)
- `Year`
- `Previous Month`
- `Previous Closing`
- `Current Opening`
- `Current Closing`
- `Status`
- `Auto Flow`
- `ADMIN ACCESS`
- `Password required for protected settings`
- `Union Name`
- `Active`
- `Notes`
- `Report-P1` through `Report-P10` labels in the control/report areas
- `Opening`
- `Closing`
- `Formula Cell`
- `Save`
- `Admin access`

Bengali strings are present in the workbook. The raw extraction output contains encoding-rendering issues for some Bengali strings in the current terminal path, so exact Bengali heading transcription beyond the successfully preserved XML/shared-string records is `UNKNOWN` in this audit. The original workbook remains authoritative for those strings.

## 3. Formula Inventory

A complete formula record is stored in [docs/excel-audit/formula_inventory.json](excel-audit/formula_inventory.json). Each record contains:

- worksheet name
- cell address
- exact formula text as stored in the workbook
- cached value
- `VERIFIED` status

Summary:

- Formula cells extracted: **836**
- Worksheets containing formulas: **11**
- Formula records with cached values: **836**
- External workbook references detected in formulas: **0**

Formula counts by sheet:

| Sheet | Formula cells |
|---|---:|
| `MONTHLY_CONTROL` | 42 |
| `Report-P1` | 121 |
| `Report-P2` | 167 |
| `report-P3` | 58 |
| `Report-P4` | 25 |
| `Sheet7` | 43 |
| `Repoprt-P8` | 69 |
| `Report-P9` | 92 |
| `Report-P10` | 92 |
| `Projection-2` | 43 |
| `Projection-1` | 84 |

Representative exact monthly formulas are:

- `MONTHLY_CONTROL!F6:F19`: `D6` through `D19`
- `MONTHLY_CONTROL!H6:H19`: `IF(G6="","OPEN","SAVED")` through the corresponding row references
- `MONTHLY_CONTROL!I6:I19`: `IF(F6=0,"AUTO","CHECK")` through the corresponding row references

The JSON inventory contains the complete exact text, including the report and projection formulas. No formula was translated into TypeScript, simplified, or newly invented.

## 4. Input and Output Map

### Verified inputs

The workbook directly verifies **5 input ranges/cells through data validation**:

| Sheet | Cell/range | Validation |
|---|---|---|
| `LOGIN` | `C10` | list: `Admin,Union User` |
| `LOGIN` | `C12` | list; source is an inline list containing `ALL` and union entries |
| `CONTROL_PANEL` | `B7` | list; source is an inline list of union entries |
| `CONTROL_PANEL` | `B8` | list; source is an inline list of month entries |
| `CONTROL_PANEL` | `B10` | list: `Admin,Union User` |

These are validation-backed inputs, not a complete input-cell inventory. All other input classifications remain `UNKNOWN` because position, style, protection, and business purpose alone are insufficient evidence.

### Verified outputs

The audit classifies the **836 formula cells** as verified calculated/output cells. Their exact addresses, formulas, and cached values are in `formula_inventory.json` and are also represented in `input_output_map.json`.

The audit does not classify non-formula cells as outputs merely because they contain numbers or labels.

## 5. Important Constants and Configuration Cells

The workbook shared-string inventory exposes configuration/default values and labels including:

- role options `Admin` and `Union User`
- union selector value `ALL`
- month value `August`
- previous-month value `July`
- an `14 unions enabled` configuration note
- default admin and union-user credential notes
- control labels `Open`, `Finalized`, `Setup`, `Assigned union only`, and `Password required for protected settings`

The exact cell address, intended authority, and whether each value is user-editable or macro-controlled are `UNKNOWN` from the current cell-value extraction. Credentials are recorded only as the presence of default credential notes here; they are not treated as production credentials.

## 6. Validation and Dropdown Inventory

The workbook contains **5 validation rules**, all of type `list`:

- `LOGIN!C10`
- `LOGIN!C12`
- `CONTROL_PANEL!B7`
- `CONTROL_PANEL!B8`
- `CONTROL_PANEL!B10`

The exact raw validation attributes and formula bodies are in [docs/excel-audit/validation_inventory.json](excel-audit/validation_inventory.json). The corresponding dropdown inventory is in [docs/excel-audit/dropdown_inventory.json](excel-audit/dropdown_inventory.json).

No report-sheet data validations were found by this XML audit. This does not establish that report cells are intended to be editable; their complete input/protection classification remains `UNKNOWN`.

## 7. Buttons, Shapes, Form Controls, and Macros

The workbook parts contain:

- **9 drawing anchors** across `drawing1.xml` and `drawing2.xml`
- **9 control-property XML parts** under `xl/ctrlProps/`
- **1 `vbaProject.bin`** workbook VBA binary

Exact displayed text, worksheet location, assigned macro, VBA module/procedure, and purpose for these objects are `UNKNOWN` from the available XML inspection. The audit did not decompile or execute VBA. The structured object record is in [docs/excel-audit/buttons_macros.json](excel-audit/buttons_macros.json).

The presence of drawing and control parts, plus `vbaProject.bin`, verifies that workbook objects/macros are present as package parts. It does not verify their behavior.

## 8. Named Ranges and Print Areas

The workbook contains **12 defined-name records**, all named `_xlnm.Print_Area` and scoped to local sheets:

- `Projection-1!$A$1:$AN$100`
- `Projection-2!$A$1:$W$100`
- `Repoprt-P8!$A$1:$AI$101`
- `Report-P1!$A$1:$AN$22`
- `Report-P10!$A$1:$AQ$100`
- `Report-P2!$A$1:$AT$101`
- `report-P3!$A$1:$AQ$100`
- `Report-P4!$A$1:$AG$100`
- `Report-P9!$A$1:$AQ$100`
- `Sheet5!$A$1:$AK$100`
- `Sheet6!$A$1:$AF$100`
- `Sheet7!$A$1:$AS$101`

No non-print defined names were identified. Complete named-range data is in [docs/excel-audit/named_ranges.json](excel-audit/named_ranges.json).

## 9. Merged Cells

Merged ranges extracted: **534**.

The complete sheet/range inventory is in [docs/excel-audit/merge_inventory.json](excel-audit/merge_inventory.json). Merge counts are summarized in the workbook inventory table above.

## 10. Print Audit

Print settings were recorded for all **18 worksheet records** in [docs/excel-audit/print_settings.json](excel-audit/print_settings.json).

Verified raw settings:

- Report and projection sheets use `paperSize="9"`.
- `Report-P1` is landscape with `scale="80"`.
- `Report-P2` is portrait with `scale="44"`.
- `report-P3` is portrait with `scale="43"`.
- `Report-P4` is portrait with `scale="46"`.
- `Sheet5` and `Sheet6` are portrait with `scale="45"`.
- `Sheet7` is portrait with `scale="30"`.
- `Repoprt-P8` is portrait with `scale="46"`.
- `Report-P9` is portrait with `scale="45"`.
- `Report-P10` is portrait with `scale="47"`.
- `Projection-2` is portrait with `scale="45"`.
- `Projection-1` is portrait with `scale="31"`.
- Report/projection print options record horizontal and vertical centering set to `1`.
- Report/projection margins are recorded in the structured print inventory. `Report-P1` uses left/right `0.7`, top/bottom `0.75`, header/footer `0.3`; the other report/projection sheets use left/right `0.15`, top/bottom `0.2`, header/footer `0.1`.
- Control/non-report sheets with available margin records use left/right `0.75`, top/bottom `1`, header/footer `0.5`.

The following are `UNKNOWN` from this audit:

- Human-readable paper-size name beyond raw code `9`
- Header and footer content
- Explicit page-break inventory
- Print-title rows/columns
- Complete fit-to-width/fit-to-height interpretation where only scale is present

## 11. Freeze Panes, Hidden Rows/Columns, and Protection

Verified freeze panes:

- `UNION_MANAGEMENT`: rows above row 4 frozen (`ySplit="3"`, `topLeftCell="A4"`)
- `ADMIN_PANEL`: rows above row 22 frozen (`ySplit="5"`, `topLeftCell="A22"`)
- `MONTHLY_CONTROL`: rows above row 6 frozen (`ySplit="5"`, `topLeftCell="A6"`)
- `CONTROL_PANEL`: rows above row 15 frozen (`ySplit="6"`, `topLeftCell="A15"`)

Freeze panes for the remaining sheets are `UNKNOWN`.

Hidden rows:

- `report-P3` row `6` is hidden.
- No other hidden rows were identified in the parsed worksheet row records.

Hidden columns:

- No hidden columns were identified in the parsed column records.

Protection:

- Workbook structure protection is present with `lockStructure="1"` and workbook password hash metadata.
- Sheet protection is present on `Report-P1` and `Projection-1`, with SHA-512 hash/salt/spin-count metadata and `objects="1"`, `scenarios="1"`.
- Other sheet protection states are recorded as `NONE` by this audit parser.
- The exact password values and the complete semantic meaning of every protection setting are `UNKNOWN`.

## 12. Opening, Closing, Carry-Forward, and Dependencies

### Monthly control formulas

`MONTHLY_CONTROL` has 42 formula cells:

- `F6:F19` directly reference `D6:D19`.
- `H6:H19` return `OPEN` when the corresponding `G` cell is empty, otherwise `SAVED`.
- `I6:I19` return `AUTO` when the corresponding `F` cell equals zero, otherwise `CHECK`.

The workbook shared strings identify fields including `Previous Month`, `Previous Closing`, `Current Opening`, `Current Closing`, `Status`, and `Auto Flow`. The exact row-to-field mapping must be read from the worksheet cells; the formula inventory preserves formulas and cached values but does not assign business meaning to a cell based only on position.

### Cross-sheet formula dependencies

The audit extracted **187 cross-sheet references**. Grouped by source and referenced sheet:

| Source sheet | Referenced sheet | References |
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

The complete cell-level dependency records are in [docs/excel-audit/cross_sheet_dependencies.json](excel-audit/cross_sheet_dependencies.json).

No external workbook references matching `[workbook]` syntax were detected in the 836 formula texts.

### Carry-forward conclusion

This audit verifies the workbook's monthly-control formulas and cross-sheet dependencies, but it does **not** verify that the existing software `CF-001` implementation exactly matches the workbook's opening/closing or carry-forward behavior. No direct cross-sheet formula implementing the documented `Previous Month Closing -> Next Month Opening` rule was identified in the extracted monthly-control formulas. The exact business linkage remains `UNKNOWN` until the relevant workbook rows, macros, and procedures are correlated.

## 13. Excel Audit vs Existing Implementation

| Excel behavior/evidence | Current implementation | Difference | Severity | Recommended action |
|---|---|---|---|---|
| Workbook has 18 sheets, including hidden `USERS`, projections, admin/login sheets, and name variants. | Top-level implementation has report JSON for P1-P10 and core auth/db/formula modules. | The implementation/specification does not reflect the complete workbook sheet inventory. | High | Freeze the audited sheet names and mappings in the specification before report work. |
| Workbook contains 836 formula cells across 11 sheets. | `docs/FORMULA_MAPPING.md` documents only `CF-001`; the formula engine refuses undocumented Excel-like formulas. | Existing software intentionally covers only one documented business rule, while the workbook has many formulas. | High | Keep all workbook formulas as audit records and do not implement them until approved and mapped. |
| Workbook has exact formula text and cached values for all 836 extracted formulas. | Existing report template metadata records formula counts/function summaries, not a complete formula-cell inventory. | Cell addresses and exact formula text are not represented in the current report implementation contract. | High | Use `formula_inventory.json` as the source for later approved formula mapping. |
| Workbook defines 5 list validations/dropdowns on `LOGIN` and `CONTROL_PANEL`. | Existing report template metadata records zero validations for report sheets and the top-level implementation has no workbook validation module. | Login/control validation behavior is not represented in the current implementation audit. | Medium | Preserve the five exact validation records in the specification. |
| Workbook has 12 print-area defined names, with report-name variants and placeholder sheets. | Existing template index maps P1-P10 using normalized report IDs and hard-coded print areas. | The normalized mapping hides workbook naming variants and does not represent all 12 defined print areas. | High | Confirm approved logical-to-workbook sheet mapping before changing templates. |
| Workbook has 534 merged ranges and sheet-level protection on at least two sheets. | Existing metadata includes merge counts; current top-level code does not evidence complete merge-range or protection behavior. | Structural/protection fidelity is incomplete. | High | Preserve merge/protection inventories for a later report-fidelity phase. |
| Workbook contains drawings, controls, and `vbaProject.bin`. | Existing implementation has no verified macro/control integration. | Macro and object behavior is not implemented or verified. | High | Inspect VBA/control relationships separately before reproducing any action. |
| `MONTHLY_CONTROL` formulas are direct row references and status/auto-flow formulas. | Existing `CF-001` maps previous closing to next opening based on the specification. | Exact equivalence with workbook logic is not established; no direct workbook carry-forward formula was found in the extracted monthly formulas. | High | Do not claim CF-001 is Excel-equivalent until workbook rows/macros are correlated. |
| No external workbook formula references were detected. | Existing software is designed for offline/local operation. | This aspect is compatible, but not proof of complete offline feature parity. | Low | Retain as a verified workbook fact. |

## 14. Unknowns and Audit Limitations

For reporting purposes, the generated structured audit artifacts contain **961 explicit `UNKNOWN` markers**. This is a count of placeholder markers in generated JSON, not a count of distinct unresolved workbook facts; repeated markers for the same category are included.

Important unresolved or limited areas:

- Exact business classification of every non-formula cell as input/output
- Exact cell-level protection semantics for every cell
- Human-readable Bengali heading transcription where terminal decoding is not reliable
- Exact displayed text, location, assigned macro, and purpose for drawing/control objects
- VBA module and procedure inventory; `vbaProject.bin` is present but not inspected/decompiled
- Header/footer contents
- Explicit page breaks and print-title settings
- Complete named ranges beyond the 12 print-area names found
- Formula recalculation and independent verification of cached values
- Complete correlation of shared-formula dependencies, macros, and workbook behavior
- Exact opening/closing/carry-forward business linkage

The XML parser is intentionally limited and read-only. It does not execute Excel, recalculate formulas, execute macros, or infer business meaning from cell position.

## 15. Audit Artifacts

Created structured audit files:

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

Read-only audit utility:

- [scripts/audit-excel-workbook.mjs](../scripts/audit-excel-workbook.mjs)

## 16. Final Audit Metrics

1. Workbook sheets audited: **18**
2. Formula cells extracted: **836**
3. Input cells/ranges identified through validation: **5**
4. Output cells identified as formula cells: **836**
5. Validations identified: **5**
6. Dropdowns identified: **5**
7. Named ranges identified: **12**; all are print-area names
8. Merged ranges identified: **534**
9. Buttons/shapes/macros identified: **18 package-level drawing/control records plus 1 VBA project binary**; behavior and procedure identities are `UNKNOWN`
10. Print configurations identified: **18 worksheet records**, with **12 exact print-area names**
11. Explicit `UNKNOWN` markers in generated structured artifacts: **961**; this is not a distinct-fact count
12. Important discrepancies: workbook formula/sheet/validation/protection/macro scope is materially broader than the current implementation mapping; exact CF-001 equivalence is not verified
13. Files created/modified: this report, the read-only audit utility, and the 10 structured files listed above
14. Audit limitations: VBA behavior, control assignments, recalculation, complete input/output classification, headers/footers, page breaks, and exact carry-forward linkage remain unresolved

## Conclusion

Phase 0 workbook inspection is substantially complete at the Open XML inventory level, but it is not equivalent to behavioral verification in Excel. The next development gate is to review and approve these exact workbook facts, resolve the explicitly listed `UNKNOWN` items, and only then update the specification and begin any formula/report implementation.
