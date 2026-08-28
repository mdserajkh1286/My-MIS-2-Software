# Formula Mapping

**Source of truth:** `MASTER_SPECIFICATION.md`
**Engine source:** `src/formulas/`
**Rule:** Do not invent, simplify, or replace formulas. Anything not written in the specification stays **UNKNOWN**.

This document is the inventory the calculation engine is allowed to execute. It is not an Excel audit. When the original workbook audit records real cell formulas, add them here with evidence; do not guess.

---

## 1. Policy

| Rule | From specification |
|---|---|
| Exact Excel formula list | **UNKNOWN** (`MASTER_SPECIFICATION.md` §5, §34) |
| Do not invent formulas | §5, §36 |
| Formula cells stay locked | §6, §29 |
| Input-cell map | **UNKNOWN** |
| Output-cell map | **UNKNOWN** |
| Known Excel numeric results for P1–P10 | **Not recorded** in the specification |

The engine evaluates **only** formulas in section 2. Any other Excel-like expression (`SUM`, `IF`, cell `B5`, Report-P1 totals, percentages) is refused.

---

## 2. Documented calculations

### CF-001 — Previous Month Closing → Next Month Opening

| Audit field | Value |
|---|---|
| ID | `CF-001` |
| Source | `MASTER_SPECIFICATION.md` §13, §15, §32 |
| Sheet | `MONTHLY_CONTROL` (verified fields, not an Excel address) |
| Cell address | **UNKNOWN** |
| Exact formula (as specified) | **Previous Month Closing → Next Month Opening** |
| Example | **July Closing → August Opening** |
| Inputs | Union; Year; Previous Month; Previous Closing; Current Month |
| Output | Current Opening |
| Dependency | Previous period **Current Closing** is the **Previous Closing** used for the next period |
| Formula type | Carry-forward |
| Protection | Automatic; union-specific; month-specific; relevant-field-specific; traceable; protected from accidental overwrite |
| Relevant report cells (P1–P10) | **UNKNOWN** (`§15` requires field-specific copy but does not name cells) |
| Auto Flow field | Verified to exist (`§13`); exact Excel auto-flow formula is **UNKNOWN** |
| Known Excel result | **UNKNOWN** (no workbook value is recorded in the specification) |

**Calculation logic (only what the specification states):**

1. Identify the previous period (`Previous Month` + year) and the current period (`Current Month` + year) for one union.
2. Current period must be the next calendar month after the previous period (July → August; December → January of the next year).
3. Set **Current Opening** equal to **Previous Closing**.
4. Do not mix unions or non-adjacent months.
5. If Current Opening is already set to a different value, refuse overwrite.
6. Do not copy unnamed Report-P1–P10 cells.

**Expected software output:** `opening === previousClosing` (including `null` when Previous Closing is empty).
**Excel comparison:** unavailable until the workbook audit records a cell address and a sample value.

---

## 3. Excel worksheet formulas (not documented)

`MASTER_SPECIFICATION.md` §2 and §11 name these sheets. **No formula text, cell address, input range, or Excel result is given for any of them.**

| Sheet | Status | Cell | Exact formula | Inputs | Output | Dependency | Type | Protection | Known Excel result |
|---|---|---|---|---|---|---|---|---|---|
| CONTROL_PANEL | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| USERS | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| MONTHLY_CONTROL | UNKNOWN as Excel formulas; CF-001 is the documented business rule above | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P1 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P2 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P3 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P4 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P5 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P6 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P7 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P8 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P9 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Report-P10 | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |
| Projection | UNKNOWN (`§2`) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Formula cells locked (§6) | UNKNOWN |

Totals, subtotals, percentages, and closing values are described as output *kinds* (`§7`). They are **not** mapped to cells or expressions here.

---

## 4. Comparison to Excel

| Formula | Software output | Known Excel result | Comparison |
|---|---|---|---|
| CF-001 | Current Opening = Previous Closing | **UNKNOWN** | Not comparable; specification has no workbook sample |
| Any Report-P1–P10 formula | Refused | **UNKNOWN** | Not implemented; not invented |

When a later Excel audit fills in `exactFormula`, `cellAddress`, and a verified result, add a row here and a unit test that asserts `softwareOutput === knownExcelResult`.

---

## 5. Engine contract

- `evaluateDocumentedFormula` runs only IDs in section 2.
- `refuseUndocumentedFormula` throws `FORMULA_UNKNOWN` for every other ID.
- `compareToKnownExcelResults` returns `status: "unavailable"` while `knownExcelResult` is **UNKNOWN**.
- No `SUM`, `IF`, or A1 parser is included, because those formulas are not in `MASTER_SPECIFICATION.md`.

## 6. Audited MONTHLY_CONTROL formulas

`docs/excel-audit/formula_inventory.json` verifies the following formula families in every row from 6 through 19. They are implemented as dedicated typed functions; the engine does not add a general-purpose Excel parser.

| ID | Cells | Exact audited formula | Runtime result |
|---|---|---|---|
| `MC-OPENING` | `F6:F19` | `Drow` | Same-row Previous Closing |
| `MC-STATUS` | `H6:H19` | `IF(Grow="","OPEN","SAVED")` | `OPEN` for empty Current Closing; otherwise `SAVED` |
| `MC-AUTO-FLOW` | `I6:I19` | `IF(Frow=0,"AUTO","CHECK")` | `AUTO` only for numeric zero Current Opening; otherwise `CHECK` |

The audited workbook cached values are `0`, `SAVED`, and `AUTO`, respectively. They are not universal runtime expected values, so Excel comparison remains unavailable for supplied runtime values.

**END OF FORMULA_MAPPING.md**
