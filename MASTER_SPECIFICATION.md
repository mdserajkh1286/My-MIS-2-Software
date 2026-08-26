# MASTER_SPECIFICATION.md

## Professional Offline Union Report Software

**Status:** Specification frozen after Phase 0 audit — verified-core implementation authorized
**Source of Truth:** Original Excel workbook. Supplied report images are visual reference only.
**Core rule:** Original Report-P1 to Report-P10 row/column/formula/layout structure must not be redesigned.

---

## 1. Source-of-Truth Rules

1. Original Excel workbook is the official template.
2. Exact workbook content overrides assumptions.
3. If a value, formula, cell, validation, button, or behavior cannot be verified, write **UNKNOWN**.
4. After the Phase 0 audit and this specification freeze, coding may begin only within the implementation boundary in §38.
5. Software UI may be modernized, but official report templates must remain faithful to Excel.

---

## 2. Verified Worksheet Structure

The following 18 worksheet names and states are frozen from the audited workbook. Names are case-sensitive and spelling-sensitive; they must not be normalized or silently renamed.

| Exact workbook sheet | State | Used range | Formula cells | Logical purpose |
|---|---|---|---:|---|
| LOGIN | visible | A1:F15 | 0 | Login/user access |
| UNION_MANAGEMENT | visible | A1:F17 | 0 | Union management |
| ADMIN_PANEL | visible | A1:H20 | 0 | Administration |
| MONTHLY_CONTROL | visible | A1:I19 | 42 | Monthly opening/closing control |
| CONTROL_PANEL | visible | A1:H22 | 0 | Union-based report management |
| Report-P1 | visible | A1:AO193 | 121 | Report page 1 |
| Report-P2 | visible | A1:AT101 | 167 | Report page 2 |
| report-P3 | visible | A1:AQ100 | 58 | Report page 3 |
| Report-P4 | visible | A1:AG100 | 25 | Report page 4 |
| Sheet5 | visible | A1:AK100 | 0 | Report page 5 candidate |
| Sheet6 | visible | A1:AF100 | 0 | Report page 6 candidate |
| Sheet7 | visible | A1:AS101 | 43 | Report page 7 candidate |
| Repoprt-P8 | visible | A1:AI101 | 69 | Report page 8 candidate |
| Report-P9 | visible | A1:AQ100 | 92 | Report page 9 |
| Report-P10 | visible | A1:AQ100 | 92 | Report page 10 |
| Projection-2 | visible | A1:W100 | 43 | Projection 2 |
| Projection-1 | visible | A1:AN100 | 84 | Projection 1 |
| USERS | hidden | A1:E16 | 0 | Username / role / union assignment |

**VERIFIED:** The workbook contains 18 worksheets, 17 visible and 1 hidden, and 836 formula cells. The exact structural inventory is also preserved in `docs/excel-audit/workbook_inventory.json` and `docs/EXCEL_AUDIT_REPORT.md`.

The Control Panel maps logical pages 1–10 to the workbook sequence. `report-P3`, `Repoprt-P8`, `Sheet5`, `Sheet6`, and `Sheet7` are the exact workbook names and must remain so in audit mappings even where their logical report labels identify P3, P8, P5, P6, and P7.

---

## 3. Row and Column Structure

For Report-P1 through Report-P10:

- Exact row count = Original Excel
- Exact column count = Original Excel
- Exact row order
- Exact column order
- Exact merged cells
- Exact headings
- Exact borders
- Exact formulas
- Exact report sequence
- Exact print structure

**VERIFIED:** Exact used ranges, row counts, column counts, formula counts, and merge counts are recorded per sheet in `docs/excel-audit/workbook_inventory.json`. The full merged-range inventory is preserved in `docs/excel-audit/merge_inventory.json`.

Do not guess row/column counts.

---

## 4. Headings

All Bengali headings must be copied from the original Excel cells.

The supplied images visibly contain items such as:

- ইউনিয়ন নম্বর
- ইউনিয়নের মোট সক্ষম দম্পতির সংখ্যা
- পুরাতন
- নতুন
- মোট
- কোন পদ্ধতি মেনি
- অন্য পদ্ধতি নিয়েছে
- সর্বমোট
- প্রসব পরবর্তী মেয়াদ উত্তীর্ণ
- পরিদর্শন-১
- পরিদর্শন-২
- পরিদর্শন-৩
- পরিদর্শন-৪
- মোট জীবিত জন্মের সংখ্যা
- মৃত জন্ম (Still Birth)

This image-derived list is not a replacement for the Excel cell text. Exact spelling must come from Excel.

---

## 5. Formula Audit

**VERIFIED:** The audited workbook contains 836 formula cells. Exact sheet, cell, formula text, and cached value records are preserved in `docs/excel-audit/formula_inventory.json`. Cached values are stored workbook values; this audit did not recalculate formulas.

Before coding, record for every formula:

- Sheet
- Cell address
- Exact formula
- Input cells/ranges
- Output cell
- Dependency
- Formula type
- Protection status

**Rule:** Do not simplify, replace, or invent formulas. Reproduce only formulas that are independently approved for implementation. Undocumented formula records remain audit evidence and do not require implementation.

---

## 6. Input Cells

Input cells are the original cells permitted for data entry.

**Exact input-cell coordinates:** UNKNOWN.

Verified protection concept:

- Formula cells remain locked.
- Non-formula cells may be editable.
- Data-entry mode must never unlock formula cells.

---

## 7. Output Cells

Output cells include calculated totals, subtotals, percentages, closing values, and other derived values.

**Exact output-cell map:** UNKNOWN until workbook audit.

---

## 8. Data Validation

Preserve all original Excel validation.

Audit:

- Cell/range
- Validation type
- Allowed values
- Source
- Blank handling
- Error message
- Input message

**Exact validation rules:** UNKNOWN.

---

## 9. Dropdowns

Preserve original dropdowns exactly.

Audit:

- Cell/range
- List values
- Source range
- Default value
- Blank allowed
- Selection behavior

**Exact dropdown inventory:** UNKNOWN.

Do not invent new report dropdowns.

---

## 10. Buttons / Actions

Required software actions:

- Login
- Open report
- Save
- Search
- Edit
- Delete
- Print
- PDF
- Backup
- Restore
- Open month
- Finalize month
- Reopen month
- User management
- Union management
- Permission management

**VERIFIED:** Nine form-button controls exist: five on `CONTROL_PANEL` and four on `Report-P1`. Their exact captions and assignments are preserved in `docs/excel-audit/control_macro_correlation.json`.

Verified assignments are `DataEntryMode`, `LayoutEditMode`, `SaveSystem`, `LockAllMode`, and `PDFCurrentReport`. Safe VBA string evidence also identifies `OpenNextMonth`, `FinalizeMonth`, `SyncMonthlyControl`, and report/PDF procedures. Control assignments establish metadata only; runtime behavior remains subject to §15 and §38.

---

## 11. Report System

Official reports:

1. Report-P1
2. Report-P2
3. Report-P3
4. Report-P4
5. Report-P5
6. Report-P6
7. Report-P7
8. Report-P8
9. Report-P9
10. Report-P10

Final printed/PDF output must visually match the Excel template.

---

## 12. Print Area / Page Setup

Verified existing report setup:

- A4 paper
- Landscape
- Fit to 1 page wide
- Fit to 1 page tall
- Print Area = UsedRange
- Center horizontally
- Center vertically

However, if the true original workbook contains different settings, the original workbook overrides this derived setup.

**VERIFIED audit boundary:** Raw per-sheet print areas, orientations, scales, margins, centering, and other recorded settings are preserved in `docs/excel-audit/print_settings.json` and `docs/EXCEL_AUDIT_REPORT.md`. The audit does not authorize replacing those sheet-specific settings with the generic defaults above.

Audit additionally:

- Margins
- Header/footer
- Page breaks
- Print titles
- Scaling
- Gridline printing
- Row/column heading printing

---

## 13. Monthly Opening

Verified MONTHLY_CONTROL fields:

- Union
- Year
- Previous Month
- Previous Closing
- Current Month
- Current Opening
- Current Closing
- Status
- Auto Flow

The system must preserve monthly history.

**VERIFIED static Excel mappings:**

- `MONTHLY_CONTROL!D6:D19` is `Previous Closing`.
- `MONTHLY_CONTROL!F6:F19` is `Current Opening`.
- `MONTHLY_CONTROL!F6:F19` contains same-row formulas `D6` through `D19`.
- In the inspected workbook state, the cached values in both ranges are `0`.

The static same-row relationship is `MONTHLY_CONTROL!F6:F19 = MONTHLY_CONTROL!D6:D19`. This does not verify a runtime `OpenNextMonth` mutation or a next-period record creation.

---

## 14. Monthly Closing

The system must support:

- Current Closing
- Month finalization
- Status tracking
- Protection after finalization
- Historical preservation

Exact original reopen rules: **UNKNOWN**.

**UNKNOWN and NOT IMPLEMENTED unless separately approved:** finalized-period runtime behavior, reopening behavior, and any protection transition caused by finalization.

---

## 15. Carry Forward

Non-negotiable business rule:

**Previous Month Closing → Next Month Opening**

Example:

**July Closing → August Opening**

Carry-forward must be:

- Automatic
- Union-specific
- Month-specific
- Relevant-field-specific
- Traceable
- Protected from accidental overwrite

### CF-001 status: PARTIALLY-VERIFIED

**VERIFIED:** In the audited workbook, `Previous Closing` is `MONTHLY_CONTROL!D6:D19`, `Current Opening` is `MONTHLY_CONTROL!F6:F19`, and each current-opening formula refers to the same row's previous-closing cell. `Status` is `MONTHLY_CONTROL!H6:H19` with `IF(Grow="","OPEN","SAVED")`. `Auto Flow` is `MONTHLY_CONTROL!I6:I19` with `IF(Frow=0,"AUTO","CHECK")`.

**VERIFIED intent evidence:** `vbaProject.bin` contains `OpenNextMonth` and the message `Next month opened. Previous Closing has been carried to Opening.`

**UNKNOWN and NOT IMPLEMENTED:** runtime cells changed by `OpenNextMonth`; runtime `Current Closing` to next-period `Opening` propagation; finalized-period behavior; existing-opening overwrite/conflict behavior; December-to-January runtime behavior; and the automatic-save/caller relationship. These are documented in `docs/excel-audit/CF001_FINAL_BEHAVIOR.md` and must not be invented.

CF-001 may be implemented only as the verified/approved core carry-forward contract. It must not be described as Excel-equivalent until the listed runtime unknowns are independently resolved.

---

## 16. Search

Required search:

- Union
- Month
- Year
- Report
- Historical records

**Original Excel search behavior:** UNKNOWN.

Modern search UI is allowed outside the official report layout.

---

## 17. Edit

Union User:

- Edit assigned union only
- Edit only when month is open
- Cannot edit formula cells
- Cannot change report structure

Admin:

- Can manage users/unions
- Can control month status
- Can perform authorized corrections

---

## 18. Delete

Delete must require:

- Permission check
- Confirmation
- Record identification
- Audit logging
- Protection against deleting templates/formulas

**Original Excel delete behavior:** UNKNOWN.

Final deletion policy must be confirmed before implementation.

---

## 19. Login

Verified role model:

### Admin
Global/system access.

### Union User
Assigned-union access.

Production system must use secure password hashing; development/sample passwords must not automatically become production credentials.

Exact original credential/security model: **UNKNOWN**.

---

## 20. Admin Permissions

Admin must be able to:

- Create/edit/disable unions
- Create users
- Assign users to unions
- Manage permissions
- Open month
- Finalize month
- Reopen month
- Backup
- Restore
- View activity history

---

## 21. Union User Permissions

Union User may:

- Login
- Select assigned union
- Select month/year
- Enter data
- Save
- Edit open-month data
- Search permitted data
- Print
- Export PDF

Union User may not:

- Access another union
- Change formulas
- Change report layout
- Manage users
- Manage system settings
- Modify protected templates

---

## 22. Backup / Restore

Required:

- Manual backup
- Optional automatic backup
- Backup before restore
- Restore confirmation
- Backup version/date/time
- Integrity check

**Original Excel backup mechanism:** UNKNOWN.

---

## 23. Data Structure

Logical entities:

### Users
- User ID
- Username
- Role
- Union ID
- Status
- Password hash
- Created/updated time

### Unions
- Union ID
- Union name
- Status

### Reporting Period
- Union ID
- Year
- Month
- Opening
- Closing
- Status
- Finalized date/user

### Report Data
- Union
- Year
- Month
- Report ID
- Source field/cell identifier
- Value
- Data type
- Updated by/time

### Audit Log
- User
- Action
- Union
- Report
- Record
- Time
- Old value
- New value

This logical data model must not alter the printed report structure.

---

## 24. Bengali Input

Required:

- Unicode Bengali
- Bengali text entry
- Bengali numerals where applicable
- Bengali search
- Copy/paste
- No character corruption
- Correct Bengali rendering

---

## 25. Offline Requirements

Normal operation must work without internet:

- Login
- Data entry
- Save
- Search
- Reports
- Monthly control
- Print
- PDF
- Backup
- Restore

Internet must not be required for daily operation.

---

## 26. Windows Desktop

Primary target:

**Professional Windows Offline EXE**

Requirements:

- Fast startup
- Local database
- Bengali UI
- Printer support
- PDF export
- Backup/restore
- Secure login
- Offline operation

Programming language/framework: **UNKNOWN** until architecture phase.

---

## 27. Mobile

Mobile support is desired but not fully specified.

UNKNOWN:

- Android mandatory or optional
- iOS requirement
- Offline mobile database
- Synchronization
- Mobile editing workflow
- Mobile report printing

Therefore Windows desktop is the primary release target unless the user confirms otherwise.

---

## 28. Control Panel

Verified Control Panel concepts:

- বিষয়
- নির্বাচন/তথ্য
- রিপোর্ট
- Sheet
- অবস্থা
- ব্যবহার
- নির্দেশনা
- ইউনিয়ন
- মাস
- বছর
- ইউজার
- Opening
- Closing

Mappings:

- পৃষ্ঠা ১ → Report-P1
- পৃষ্ঠা ২ → Report-P2
- পৃষ্ঠা ৩ → Report-P3
- পৃষ্ঠা ৪ → Report-P4
- পৃষ্ঠা ৫ → Report-P5
- পৃষ্ঠা ৬ → Report-P6
- পৃষ্ঠা ৭ → Report-P7
- পৃষ্ঠা ৮ → Report-P8
- পৃষ্ঠা ৯ → Report-P9
- পৃষ্ঠা ১০ → Report-P10

---

## 29. Protection

Protect:

- Formula cells
- Report layout
- Headings
- Borders
- Merged cells
- Print configuration
- System settings

Only authorized data-entry cells may be editable.

---

## 30. Report Visual Fidelity

Must preserve:

- Same rows
- Same columns
- Same headings
- Same merged groups
- Same borders
- Same order
- Same calculations
- Same meaning
- Same print appearance

Modern UI is permitted only around the official report template.

---

## 31. Data Integrity

1. Never write into formula cells.
2. Never mix union data.
3. Never mix months.
4. Never overwrite finalized data without authorization.
5. Never break carry-forward.
6. Validate input.
7. Keep audit history.
8. Backup before restore.
9. Preserve original formulas.
10. Preserve original report structure.

---

## 32. Monthly Workflow

The following is the intended product workflow. Only the verified items in §13 and §15 may be implemented without additional approval.

1. Admin opens reporting period.
2. Union is selected.
3. Previous closing is carried to current opening where applicable. **VERIFIED static behavior:** `MONTHLY_CONTROL!F6:F19` refers to same-row `D6:D19`. **Runtime OpenNextMonth behavior: UNKNOWN and NOT IMPLEMENTED.**
4. Union User enters data.
5. Formula/output cells calculate only where the formula is independently approved; undocumented formulas remain unimplemented.
6. User saves. Automatic-save timing and the OpenNextMonth caller relationship are **UNKNOWN and NOT IMPLEMENTED**.
7. User prints/PDFs.
8. Admin verifies.
9. Admin finalizes month. Finalized-period runtime behavior is **UNKNOWN and NOT IMPLEMENTED**.
10. Next month receives previous closing as opening. Runtime `Current Closing` to next-period `Opening` propagation is **UNKNOWN and NOT IMPLEMENTED**.

---

## 33. Acceptance Tests

### Template
- [ ] P1 exact
- [ ] P2 exact
- [ ] P3 exact
- [ ] P4 exact
- [ ] P5 exact
- [ ] P6 exact
- [ ] P7 exact
- [ ] P8 exact
- [ ] P9 exact
- [ ] P10 exact

### Calculation
- [ ] Every formula reproduced
- [ ] Every total reproduced
- [ ] Every percentage reproduced
- [ ] Every dependency reproduced

### Data Entry
- [ ] Input cells editable
- [ ] Formula cells protected
- [ ] Validation works
- [ ] Dropdowns work

### Security
- [ ] Admin login
- [ ] Union User login
- [ ] Union isolation
- [ ] Permission enforcement

### Monthly
- [ ] Opening
- [ ] Closing
- [ ] Carry Forward
- [ ] Finalize
- [ ] Reopen

### Output
- [ ] A4
- [ ] Landscape
- [ ] Correct print area
- [ ] Correct page count
- [ ] PDF visually matches Excel

### Offline
- [ ] Works without internet
- [ ] Login offline
- [ ] Save offline
- [ ] Search offline
- [ ] Print offline
- [ ] Backup offline
- [ ] Restore offline

---

## 34. UNKNOWN REGISTER

The following remain **UNKNOWN** and are **NOT IMPLEMENTED** unless independently specified or evidenced:

1. Runtime `OpenNextMonth` source/destination cell mutations.
2. Runtime `Current Closing` to next-period `Opening` propagation.
3. Finalized-period runtime behavior, protection, and reopen rules.
4. Existing-opening overwrite/conflict behavior in Excel.
5. December-to-January runtime behavior in Excel.
6. Automatic-save behavior and the caller/control relationship for `OpenNextMonth`.
7. Exact VBA module ownership, procedure boundaries, signatures, and call graph.
8. Complete input-cell and non-formula output-cell maps.
9. Runtime search, delete, backup, restore, mobile, synchronization, hardware, and audit-retention behavior.
10. Implementation of undocumented formulas, even though the 836 formula records are preserved as audit evidence.

The following are no longer unknown at the audited static level and must remain preserved: the 18-sheet inventory, exact workbook sheet names, 836 formula-cell inventory, 534 merged ranges, 5 validation rules, 12 defined-name records, 9 drawing anchors, and 9 control-property records. See `docs/EXCEL_AUDIT_REPORT.md` and `docs/excel-audit/`.

---

## 35. Development Phases

### Phase 0 — Excel Audit
**COMPLETE FOR THE CURRENT AUDIT SCOPE**

Produce a complete audit of every sheet, row, column, formula, input, output, validation, dropdown, button, merge, named range, print setting and dependency.

### Phase 1 — Specification Freeze
Resolve important UNKNOWN items only through additional evidence; do not replace them with assumptions.

### Phase 2 — Data Architecture
Design local/offline storage without changing reports.

### Phase 3 — Software Shell
Login, dashboard, union, month/year selection.

### Phase 4 — Report Engine
Reproduce P1–P10 exactly.

### Phase 5 — Monthly Engine
Opening → Data Entry → Closing → Carry Forward.

### Phase 6 — Security
Admin/User permissions.

### Phase 7 — Backup/Restore

### Phase 8 — Print/PDF

### Phase 9 — Excel-vs-Software Validation

### Phase 10 — Windows EXE Release

---

## 36. FINAL DEVELOPMENT DIRECTIVE

The Phase 0 audit and specification freeze are complete for the current evidence scope. Before writing behavior beyond the verified boundary:

1. Use the frozen sheet names and audited structural inventories.
2. Use the 836 formula records as evidence, but implement only documented/approved formulas.
3. Implement only VERIFIED behavior or behavior separately approved by the product owner.
4. Keep all runtime UNKNOWN behavior explicitly unsupported and unimplemented.
5. Never redesign P1–P10.
6. Never invent formulas or convert inferred VBA intent into a runtime contract.
7. Never turn UNKNOWN into an assumption.
8. Compare every software report against the original Excel when validation evidence becomes available.

---

## 37. Specification Status

**MASTER SPECIFICATION:** FROZEN AFTER PHASE 0 AUDIT

**CF-001:** PARTIALLY-VERIFIED

**CODING STATUS:** AUTHORIZED ONLY WITHIN THE VERIFIED IMPLEMENTATION BOUNDARY

## 38. Implementation Boundary

Production code may implement only:

- The audited workbook sheet names, structural metadata, and approved report-template preservation rules.
- The verified `MONTHLY_CONTROL` field mapping: `D6:D19` Previous Closing, `F6:F19` Current Opening, `G6:G19` Current Closing, `H6:H19` Status, and `I6:I19` Auto Flow.
- The verified same-row formula behavior `Frow = Drow` for the audited monthly-control rows.
- The verified status behavior `Hrow = IF(Grow="","OPEN","SAVED")`.
- The verified auto-flow behavior `Irow = IF(Frow=0,"AUTO","CHECK")`.
- The documented CF-001 core rule that an adjacent period's Current Opening equals the same-union Previous Closing, subject to explicit product approval and existing software validation.

Production code must not implement or claim as Excel-equivalent:

- Runtime `OpenNextMonth` cell mutations or its exact caller relationship.
- Runtime Current Closing to next-period Opening propagation.
- Finalized-period runtime behavior or reopen behavior.
- Excel existing-opening overwrite/conflict behavior.
- Excel December-to-January runtime behavior.
- Automatic-save behavior associated with `SaveSystem` or `OpenNextMonth`.
- Undocumented formulas solely because they appear in the 836-cell audit inventory.

## 39. Development Gate

After this specification update, implementation may begin with the verified core behavior listed in §38. Each implementation task must identify its evidence level and must leave UNKNOWN behavior unsupported until a later audit or explicit product decision resolves it. Updating the master specification, approving a new runtime behavior, or claiming Excel equivalence requires new evidence and a subsequent specification review.

**END OF MASTER_SPECIFICATION.md**
