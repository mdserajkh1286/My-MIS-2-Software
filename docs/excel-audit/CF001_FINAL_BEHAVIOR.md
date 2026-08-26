# CF-001 Final Targeted Behavior Observation

**Date:** 2026-08-26  
**Workbook:** `Modern_MIS-2_Report_Syste.xlsm`  
**Observation mode:** non-destructive package inspection only  
**Excel/VBA runtime observation:** not available in this environment

## Observation limitation

The original workbook was not opened, no copy was executed, and no VBA or Excel action was run. Excel and alternate spreadsheet hosts were not available as executable commands. Therefore this record separates exact static OOXML evidence from runtime behavior that remains unobserved.

The source workbook remains unchanged. No source code or production formula was changed.

## Exact verified cell/range evidence

The `MONTHLY_CONTROL` worksheet is `sheet4.xml`, with the following verified headers in row 5:

| Concept | Exact verified range | Static evidence |
| --- | --- | --- |
| Previous Month | `MONTHLY_CONTROL!C6:C19` | **VERIFIED:** rows contain `July` in the inspected package |
| Previous Closing | `MONTHLY_CONTROL!D6:D19` | **VERIFIED:** header `D5` is `Previous Closing`; inspected cached values are `0` |
| Current Month | `MONTHLY_CONTROL!E6:E19` | **VERIFIED:** rows contain `August` in the inspected package |
| Current Opening | `MONTHLY_CONTROL!F6:F19` | **VERIFIED:** header `F5` is `Current Opening`; formulas are `D6` through `D19`; cached values are `0` |
| Current Closing | `MONTHLY_CONTROL!G6:G19` | **VERIFIED:** header `G5` is `Current Closing`; inspected values are `0` |
| Status | `MONTHLY_CONTROL!H6:H19` | **VERIFIED:** formulas are `IF(Grow="","OPEN","SAVED")`; cached values are `SAVED` |
| Auto Flow | `MONTHLY_CONTROL!I6:I19` | **VERIFIED:** formulas are `IF(Frow=0,"AUTO","CHECK")`; cached values are `AUTO` |

The inspected static relationship is:

```text
MONTHLY_CONTROL!F6:F19 = MONTHLY_CONTROL!D6:D19
```

This verifies same-row `Previous Closing` to `Current Opening` formula behavior in the inspected workbook state. It does not by itself verify that `OpenNextMonth` performs the transition or that the ranges are reused for a newly opened period.

## Before/after observation record

No runtime action was performed. The following is the required observation matrix, with unavailable before/after values explicitly retained as `UNKNOWN`.

| Action | Before value/range | Action performed | After value/range | Finding |
| --- | --- | --- | --- | --- |
| Open next month | `MONTHLY_CONTROL!C6:I19`: inspected state is July/August, zero values, `SAVED`, `AUTO` | Not performed | `UNKNOWN` | **UNKNOWN:** no Excel/VBA runtime available |
| Carry Previous Closing to Current Opening | `D6:D19 = 0`; `F6:F19` cached result `0` and formula `Drow` | No runtime action | `F6:F19 = 0` in inspected package | **VERIFIED static formula; runtime action UNKNOWN** |
| Current Closing to next period Opening | `G6:G19 = 0` in inspected package | Not performed | Next-period opening `UNKNOWN` | **UNKNOWN** |
| Finalize current period | Finalized flag/range `UNKNOWN` | Not performed | Finalized state `UNKNOWN` | **UNKNOWN** |
| Opening already contains a value | Existing opening test value `UNKNOWN` in workbook | Not performed | Overwrite/preserve result `UNKNOWN` | **UNKNOWN** |
| OPEN to SAVED | Formula is present; inspected cached state is `SAVED` | No runtime edit/save | Before/after transition `UNKNOWN` | **VERIFIED formula; runtime transition UNKNOWN** |
| December to January | No December/January transition was observed | Not performed | January opening `UNKNOWN` | **UNKNOWN** |

## OpenNextMonth and control relationship

- **VERIFIED:** safe strings in `vbaProject.bin` contain `OpenNextMonth` and the message `Next month opened. Previous Closing has been carried to Opening.`
- **VERIFIED:** the workbook contains a `SAVE` form button on `CONTROL_PANEL` whose control metadata assigns `[0]!SaveSystem`.
- **VERIFIED:** the discovered nine form-button assignments do not include `OpenNextMonth`.
- **INFERRED:** `OpenNextMonth` is likely invoked by a non-button workflow, another procedure, or a control relationship not recoverable from the discovered form-button metadata.
- **UNKNOWN:** the caller, exact source/destination ranges, whether it changes `MONTHLY_CONTROL!D6:D19` or `F6:F19`, and whether it saves automatically.

## Edge-case findings

| Edge case | Finding |
| --- | --- |
| Finalized current period | **UNKNOWN:** strings identify `FinalizeMonth` and `Finalized`, but no runtime state change or protected range was observed. |
| Existing Current Opening | **UNKNOWN:** static formulas show `Frow` refers to `Drow`; no runtime overwrite test was possible. |
| Empty Previous Closing | **UNKNOWN in Excel runtime:** no empty-value transition was observed. |
| Zero Previous Closing | **VERIFIED static:** inspected `F6:F19` cached values are `0`; `I6:I19` evaluates to `AUTO` when `Frow=0`. The semantic distinction between zero and empty in `OpenNextMonth` remains **UNKNOWN**. |
| December to January | **UNKNOWN:** the software contract tests this case, but no Excel observation was performed. |
| Union isolation | **UNKNOWN:** rows are union-specific by header/data layout, but macro selection behavior was not observed. |
| Save timing | **UNKNOWN:** `SaveSystem` is assigned to the SAVE button; whether `OpenNextMonth` saves before/after propagation is unverified. |

## Remaining unknowns

1. The exact runtime range changed by `OpenNextMonth`.
2. Whether `Current Closing` is copied to a next-period `Previous Closing` before opening is created.
3. The exact next-period `Current Opening` destination.
4. Finalized-period edit, reopen, and carry-forward rules.
5. Behavior when `Current Opening` is empty, equal to, or different from `Previous Closing`.
6. Runtime `OPEN -> SAVED` transition, including whether it is caused only by `Current Closing` becoming non-empty or also by saving/finalizing.
7. December-to-January runtime behavior.
8. The caller and control relationship for `OpenNextMonth`.

## CF-001 status

**CF-001 STATUS: PARTIALLY-VERIFIED**

The exact static workbook cells are now identified: `MONTHLY_CONTROL!D6:D19` is `Previous Closing`, and `MONTHLY_CONTROL!F6:F19` is `Current Opening` with verified same-row `Drow` formulas. The status formula in `H6:H19` and the `OpenNextMonth` VBA string/message are also verified.

The status cannot be `EXCEL-EQUIVALENT` because the required runtime observation was not possible. In particular, no before/after values were captured for `OpenNextMonth`, finalization, overwrite handling, next-period propagation, or December-to-January behavior. A controlled observation on a disposable workbook copy remains required before claiming full Excel equivalence or updating the master specification.