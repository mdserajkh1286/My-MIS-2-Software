# Union MIS

The runnable application is a local Node.js server that preserves the existing SQLite, authentication, formula, and audited report-template modules. It binds only to `127.0.0.1` and creates its local database at `data/mis.sqlite` (ignored by Git). On first run, the browser presents a one-time administrator setup form; no default credentials are created.

## Commands

- Install: `npm.cmd install`
- Development: `npm.cmd run dev`, then open `http://127.0.0.1:3000`
- Production verification/build: `npm.cmd run build`
- Production run: `npm.cmd start`
- Tests: `npm.cmd test`
- TypeScript verification: `npm.cmd exec tsc -- --noEmit`

Set `PORT` to choose another local port and `MIS_DB_PATH` to use an explicit SQLite file path. These should be set in the process environment, not committed to source control.

## Current application boundary

The app provides secure local login/session handling, migration on startup, first-admin bootstrap, role display, and authenticated access to P1–P10 audited template metadata. It deliberately does not present undocumented Excel formulas, input cells, editing, month finalization, or PDF export as implemented. Those features remain subject to the verified implementation boundary in `MASTER_SPECIFICATION.md`.
