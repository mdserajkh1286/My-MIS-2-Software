# UNION REPORT SOFTWARE - COMPLETE ARCHITECTURE

**Status:** Specification-based Architecture (NO CODE YET)
**Phase:** Phase 2 - Data Architecture + Shell Design
**Constraint:** Excel template structure MUST NOT be redesigned

---

## 1. FOLDER STRUCTURE

```
union-report-system/
│
├── docs/
│   ├── MASTER_SPECIFICATION.md          (Reference)
│   ├── ARCHITECTURE.md                   (This file)
│   ├── EXCEL_AUDIT_REPORT.md            (Phase 0 output - EMPTY until audit)
│   ├── API_REFERENCE.md
│   ├── DATABASE_SCHEMA.md
│   ├── SECURITY_POLICY.md
│   └── USER_MANUAL.md
│
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   ├── favicon.ico
│   │   └── assets/
│   │       ├── flags/
│   │       │   └── bd-flag.svg
│   │       ├── logo.svg
│   │       └── icons/
│   │
│   ├── src/
│   │   ├── index.tsx
│   │   ├── App.tsx
│   │   ├── config/
│   │   │   ├── constants.ts
│   │   │   ├── routes.ts
│   │   │   ├── bengali.ts                (Bengali language strings)
│   │   │   └── theme.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── UnionSelection.tsx
│   │   │   ├── MonthYearSelection.tsx
│   │   │   ├── ReportView.tsx
│   │   │   ├── ReportP1.tsx              (Report-P1 template)
│   │   │   ├── ReportP2.tsx              (Report-P2 template)
│   │   │   ├── ... ReportP10.tsx         (Report-P10 template)
│   │   │   ├── AdminPanel.tsx
│   │   │   ├── UserManagement.tsx
│   │   │   ├── UnionManagement.tsx
│   │   │   ├── BackupRestore.tsx
│   │   │   ├── SearchResults.tsx
│   │   │   └── ActivityLog.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   │   ├── MainLayout.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Footer.tsx
│   │   │   │
│   │   │   ├── Common/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Dropdown.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Table.tsx
│   │   │   │   ├── ConfirmDialog.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   └── LoadingSpinner.tsx
│   │   │   │
│   │   │   ├── Report/
│   │   │   │   ├── ReportTemplate.tsx    (Base component for P1-P10)
│   │   │   │   ├── ReportHeader.tsx
│   │   │   │   ├── ReportFooter.tsx
│   │   │   │   ├── DataCell.tsx          (Editable/Protected cell)
│   │   │   │   ├── FormulaCell.tsx       (Read-only formula output)
│   │   │   │   └── ReportPrinter.tsx
│   │   │   │
│   │   │   ├── Forms/
│   │   │   │   ├── UserForm.tsx
│   │   │   │   ├── UnionForm.tsx
│   │   │   │   └── PasswordForm.tsx
│   │   │   │
│   │   │   └── Utilities/
│   │   │       ├── BengaliInputHandler.tsx
│   │   │       ├── ExcelExporter.tsx
│   │   │       └── PDFGenerator.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useReport.ts
│   │   │   ├── useFormulas.ts
│   │   │   ├── useBengali.ts
│   │   │   ├── useOffline.ts
│   │   │   ├── useBackup.ts
│   │   │   └── useLocalStorage.ts
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts                    (API client)
│   │   │   ├── auth.service.ts
│   │   │   ├── report.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── union.service.ts
│   │   │   ├── backup.service.ts
│   │   │   ├── search.service.ts
│   │   │   ├── print.service.ts
│   │   │   └── offline.service.ts
│   │   │
│   │   ├── store/
│   │   │   ├── store.ts                  (Redux/Zustand)
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.ts
│   │   │   │   ├── reportSlice.ts
│   │   │   │   ├── uiSlice.ts
│   │   │   │   └── settingsSlice.ts
│   │   │   └── middleware/
│   │   │       └── syncMiddleware.ts     (Offline sync)
│   │   │
│   │   ├── utils/
│   │   │   ├── bengali.utils.ts
│   │   │   ├── formula.utils.ts
│   │   │   ├── validation.utils.ts
│   │   │   ├── crypto.utils.ts
│   │   │   ├── date.utils.ts
│   │   │   ├── excel.utils.ts
│   │   │   └── logging.utils.ts
│   │   │
│   │   ├── types/
│   │   │   ├── index.ts
│   │   │   ├── auth.types.ts
│   │   │   ├── report.types.ts
│   │   │   ├── user.types.ts
│   │   │   ├── union.types.ts
│   │   │   ├── formula.types.ts
│   │   │   ├── backup.types.ts
│   │   │   └── api.types.ts
│   │   │
│   │   ├── styles/
│   │   │   ├── global.css
│   │   │   ├── variables.css
│   │   │   ├── report.css                (Print-optimized styles)
│   │   │   └── responsive.css            (Mobile styles)
│   │   │
│   │   └── locales/
│   │       ├── bn.json                   (Bengali strings)
│   │       ├── en.json                   (English strings)
│   │       └── index.ts
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── README.md
│
├── backend/
│   ├── src/
│   │   ├── index.ts                      (Electron main process OR Node.js server)
│   │   │
│   │   ├── main/
│   │   │   ├── index.ts                  (Electron main window)
│   │   │   ├── preload.ts                (IPC bridge)
│   │   │   └── window.ts
│   │   │
│   │   ├── api/
│   │   │   ├── routes.ts
│   │   │   ├── auth/
│   │   │   │   ├── login.ts
│   │   │   │   ├── logout.ts
│   │   │   │   └── verify.ts
│   │   │   ├── reports/
│   │   │   │   ├── getReportData.ts
│   │   │   │   ├── saveReportData.ts
│   │   │   │   ├── getReportList.ts
│   │   │   │   └── validateReport.ts
│   │   │   ├── users/
│   │   │   │   ├── createUser.ts
│   │   │   │   ├── editUser.ts
│   │   │   │   ├── deleteUser.ts
│   │   │   │   └── listUsers.ts
│   │   │   ├── unions/
│   │   │   │   ├── createUnion.ts
│   │   │   │   ├── editUnion.ts
│   │   │   │   ├── deleteUnion.ts
│   │   │   │   └── listUnions.ts
│   │   │   ├── monthly/
│   │   │   │   ├── openMonth.ts
│   │   │   │   ├── closeMonth.ts
│   │   │   │   ├── reopenMonth.ts
│   │   │   │   └── getMonthStatus.ts
│   │   │   ├── backup/
│   │   │   │   ├── createBackup.ts
│   │   │   │   ├── restoreBackup.ts
│   │   │   │   ├── listBackups.ts
│   │   │   │   └── deleteBackup.ts
│   │   │   ├── search/
│   │   │   │   └── search.ts
│   │   │   ├── export/
│   │   │   │   ├── exportPDF.ts
│   │   │   │   ├── exportExcel.ts
│   │   │   │   └── print.ts
│   │   │   └── activity/
│   │   │       └── getActivityLog.ts
│   │   │
│   │   ├── database/
│   │   │   ├── index.ts                  (SQLite initialization)
│   │   │   ├── migrations/
│   │   │   │   ├── 001_init_schema.sql
│   │   │   │   ├── 002_add_audit_log.sql
│   │   │   │   └── 003_add_backup_table.sql
│   │   │   ├── seeders/
│   │   │   │   ├── seedAdminUser.ts
│   │   │   │   └── seedSampleUnion.ts
│   │   │   └── queries/
│   │   │       ├── users.ts
│   │   │       ├── unions.ts
│   │   │       ├── reports.ts
│   │   │       ├── monthly_control.ts
│   │   │       ├── backup.ts
│   │   │       └── activity_log.ts
│   │   │
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── report.service.ts
│   │   │   ├── formula.service.ts        (CRITICAL: Excel formula engine)
│   │   │   ├── monthly.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── union.service.ts
│   │   │   ├── backup.service.ts
│   │   │   ├── search.service.ts
│   │   │   ├── export.service.ts
│   │   │   └── activity.service.ts
│   │   │
│   │   ├── formulas/
│   │   │   ├── index.ts                  (Formula registry)
│   │   │   ├── calculator.ts             (Formula evaluation engine)
│   │   │   ├── P1_formulas.ts            (Report-P1 formulas)
│   │   │   ├── P2_formulas.ts            (Report-P2 formulas)
│   │   │   ├── ... P10_formulas.ts       (Report-P10 formulas)
│   │   │   └── validation.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── permission.middleware.ts
│   │   │   ├── logging.middleware.ts
│   │   │   ├── errorHandler.middleware.ts
│   │   │   └── validation.middleware.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── crypto.ts
│   │   │   ├── date.ts
│   │   │   ├── validation.ts
│   │   │   ├── excel.parser.ts           (For Excel audit)
│   │   │   ├── pdf.generator.ts
│   │   │   └── logging.ts
│   │   │
│   │   ├── config/
│   │   │   ├── database.config.ts
│   │   │   ├── app.config.ts
│   │   │   └── security.config.ts
│   │   │
│   │   └── types/
│   │       └── index.ts
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
│
├── desktop/
│   ├── electron/
│   │   ├── main.ts
│   │   ├── preload.ts
│   │   └── ipc-handlers.ts
│   ├── build/
│   │   ├── config.ts
│   │   ├── notarize.ts
│   │   └── installer.ts
│   ├── package.json
│   └── README.md
│
├── mobile/
│   ├── react-native/
│   │   ├── src/
│   │   ├── app.json
│   │   ├── package.json
│   │   └── README.md
│   │
│   └── web/
│       └── (Responsive React web version)
│
├── tests/
│   ├── unit/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── formulas/
│   │   └── __tests__/
│   │
│   ├── integration/
│   │   ├── auth.test.ts
│   │   ├── report.test.ts
│   │   ├── monthly.test.ts
│   │   └── backup.test.ts
│   │
│   ├── e2e/
│   │   ├── login.e2e.ts
│   │   ├── report-entry.e2e.ts
│   │   ├── monthly-workflow.e2e.ts
│   │   └── backup-restore.e2e.ts
│   │
│   ├── fixtures/
│   │   ├── sample-data.ts
│   │   ├── mock-database.ts
│   │   └── excel-samples/
│   │
│   └── jest.config.js
│
├── scripts/
│   ├── setup.sh                          (Windows setup)
│   ├── migrate-db.ts
│   ├── seed-db.ts
│   ├── backup-production.ts
│   ├── generate-installer.ts
│   └── excel-audit.ts                    (Phase 0 - Excel analysis tool)
│
├── .github/
│   └── workflows/
│       ├── build.yml
│       ├── test.yml
│       └── release.yml
│
├── .env.example
├── .gitignore
├── README.md
├── CHANGELOG.md
└── package.json (root)
```

---

## 2. TECHNOLOGY STACK

### Frontend (Desktop + Mobile)
```
Language:           TypeScript 5.x
Framework:          React 18.x + Vite
State Management:   Zustand (lightweight) OR Redux Toolkit (complex)
Styling:            Tailwind CSS + Custom CSS (for print)
Form Handling:      React Hook Form + Zod validation
Date/Time:          date-fns
Offline Storage:    IndexedDB (web) + SQLite (Electron)
Export:             jsPDF + xlsx library
Print:              native print API + custom CSS
Bengali Support:    Unicode native + Noto Sans Bengali font
Icons:              Lucide React
```

### Backend (Windows Desktop - Electron)
```
Runtime:            Node.js 18.x LTS
Framework:          Express.js (for API) OR Fastify
Database:           SQLite3 (better-sqlite3 for Electron)
Desktop:            Electron 27.x
IPC:                Electron IPC (main ↔ renderer)
Crypto:             bcrypt + crypto (Node.js native)
PDF:                pdf-lib OR pdfkit
Excel:              exceljs (for reading audit Excel)
Logging:            winston + electron-log
Archive:            archiver (for backup .zip)
Testing:            Vitest + Jest
```

### Development Tools
```
Package Manager:    pnpm (faster, better mono-repo)
Build:              Vite (frontend) + esbuild (backend)
Bundler:            Webpack (alternative for complex bundles)
Linting:            ESLint + Prettier
Type Checking:      TypeScript
Testing:            Vitest + Jest + Cypress (E2E)
Git Hooks:          Husky + lint-staged
CI/CD:              GitHub Actions
Version Control:    Git + Semantic Versioning
```

---

## 3. DATABASE SCHEMA

### SQLite Database Structure

```sql
-- CORE TABLES

-- Users
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL,                    -- 'admin' | 'union_user'
  union_id TEXT,                         -- FK: unions.id (NULL for admin)
  status TEXT DEFAULT 'active',          -- 'active' | 'inactive' | 'suspended'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT,
  updated_by TEXT,
  FOREIGN KEY (union_id) REFERENCES unions(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Unions
CREATE TABLE unions (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,             -- Bengali name
  description TEXT,
  region TEXT,                           -- Optional: region/district
  status TEXT DEFAULT 'active',          -- 'active' | 'inactive'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Monthly Control (Opening/Closing status)
CREATE TABLE monthly_control (
  id TEXT PRIMARY KEY,
  union_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,                -- 1-12
  status TEXT DEFAULT 'open',            -- 'open' | 'closed' | 'finalized'
  opening_date DATETIME,
  closing_date DATETIME,
  finalized_date DATETIME,
  finalized_by TEXT,
  opened_by TEXT,
  closed_by TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (union_id) REFERENCES unions(id),
  FOREIGN KEY (finalized_by) REFERENCES users(id),
  FOREIGN KEY (opened_by) REFERENCES users(id),
  FOREIGN KEY (closed_by) REFERENCES users(id),
  UNIQUE(union_id, year, month)
);

-- Report Data (Core: P1-P10 values)
CREATE TABLE report_data (
  id TEXT PRIMARY KEY,
  union_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,
  report_id TEXT NOT NULL,               -- 'P1' | 'P2' | ... | 'P10'
  cell_address TEXT NOT NULL,            -- 'A1' | 'B5' etc (from Excel)
  field_name TEXT,                       -- Optional Bengali label
  value TEXT,                            -- Store as TEXT (can be number/text/formula ref)
  data_type TEXT,                        -- 'number' | 'text' | 'formula' | 'date'
  formula TEXT,                          -- If calculated
  is_protected BOOLEAN DEFAULT 0,        -- 1=formula, 0=editable
  validation_rule TEXT,                  -- Optional validation JSON
  updated_by TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (union_id) REFERENCES unions(id),
  FOREIGN KEY (updated_by) REFERENCES users(id),
  UNIQUE(union_id, year, month, report_id, cell_address)
);

-- Carry Forward Log (Previous Month Closing → Current Month Opening)
CREATE TABLE carry_forward_log (
  id TEXT PRIMARY KEY,
  union_id TEXT NOT NULL,
  from_year INTEGER NOT NULL,
  from_month INTEGER NOT NULL,
  to_year INTEGER NOT NULL,
  to_month INTEGER NOT NULL,
  report_id TEXT NOT NULL,
  cell_address TEXT NOT NULL,
  carried_value TEXT,
  carried_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  carried_by TEXT,
  FOREIGN KEY (union_id) REFERENCES unions(id),
  FOREIGN KEY (carried_by) REFERENCES users(id)
);

-- Audit Log (Change tracking)
CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,                  -- 'login' | 'edit' | 'delete' | 'export' | 'finalize' | etc
  resource_type TEXT,                    -- 'report' | 'user' | 'union' | 'monthly_control' | etc
  resource_id TEXT,
  resource_name TEXT,                    -- Descriptive name
  old_value TEXT,                        -- JSON of old state
  new_value TEXT,                        -- JSON of new state
  union_id TEXT,
  details TEXT,                          -- Additional context
  ip_address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (union_id) REFERENCES unions(id),
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at),
  INDEX idx_resource (resource_type, resource_id)
);

-- Backup Metadata
CREATE TABLE backups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,               -- Local path to .zip file
  size_bytes INTEGER,
  backup_type TEXT DEFAULT 'manual',     -- 'manual' | 'automatic' | 'scheduled'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_by TEXT,
  description TEXT,
  is_verified BOOLEAN DEFAULT 0,         -- 1=integrity checked
  verification_date DATETIME,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Settings/Configuration
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  data_type TEXT,                        -- 'string' | 'number' | 'boolean' | 'json'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_by TEXT,
  FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX idx_monthly_control_union ON monthly_control(union_id);
CREATE INDEX idx_monthly_control_status ON monthly_control(status);
CREATE INDEX idx_report_data_union_month ON report_data(union_id, year, month);
CREATE INDEX idx_report_data_report_id ON report_data(report_id);
CREATE INDEX idx_audit_log_union ON audit_log(union_id);
CREATE INDEX idx_audit_log_user ON audit_log(user_id);
CREATE INDEX idx_backups_created ON backups(created_at);
```

---

## 4. MODULE LIST

### Core Modules

**4.1 Authentication Module**
```
├── Login Service
├── Password Hashing (bcrypt)
├── Token/Session Management
├── Permission Validation
├── Offline Login Support
└── Account Lock (after failed attempts)
```

**4.2 Report Module**
```
├── Report Template Engine (P1-P10)
├── Cell Data Retrieval
├── Cell Data Validation
├── Formula Calculation Engine
├── Cell Protection Logic
├── Report Rendering (HTML/Print)
├── Merge Cell Support
└── Print Area Management
```

**4.3 Formula Module** (CRITICAL)
```
├── Excel Formula Parser
├── Formula Evaluator
├── Dependency Resolver
├── Circular Reference Detection
├── Cell Reference Converter (A1 notation)
├── Math Operations
├── Aggregate Functions (SUM, AVERAGE, COUNT, etc)
├── Conditional Logic (IF, AND, OR)
├── Text Functions
├── Date Functions
├── Bengali Numeral Support
└── Formula Cache/Memoization
```

**4.4 Monthly Control Module**
```
├── Open Month Workflow
├── Close Month Workflow
├── Reopen Month Workflow
├── Finalization Logic
├── Period Validation
├── Carry Forward Engine
├── Status Tracking
└── Month History
```

**4.5 User Management Module**
```
├── User CRUD
├── Role Assignment
├── Union Assignment
├── Permission Matrix
├── User Status Management
├── Password Reset
├── Activity Tracking
└── User Audit
```

**4.6 Union Management Module**
```
├── Union CRUD
├── Union Status
├── Union Report Isolation
├── Union-User Assignment
├── Union-Month Lock
└── Union Hierarchy (if applicable)
```

**4.7 Data Entry Module**
```
├── Form Validation
├── Cell Editing
├── Dropdown Selection
├── Date Picker (Bengali calendar support)
├── Bengali Text Input
├── Numeric Input
├── Data Transformation
├── Save/Auto-save
└── Undo/Redo (optional)
```

**4.8 Search Module**
```
├── Full-Text Search
├── Filter by Union
├── Filter by Month/Year
├── Filter by Report
├── Filter by Date Range
├── Search History
└── Advanced Search
```

**4.9 Export Module**
```
├── PDF Export (report → A4 landscape)
├── Excel Export (for analysis)
├── CSV Export
├── Print Formatting
├── Header/Footer Management
├── Page Breaks
└── Image Embedding
```

**4.10 Backup/Restore Module**
```
├── Backup Creation (ZIP)
├── Backup Validation
├── Backup Listing
├── Restore Process
├── Database Integrity Check
├── Version Management
├── Scheduled Backups (optional)
└── Backup Encryption (optional)
```

**4.11 Activity Logging Module**
```
├── Action Logging
├── Change Tracking
├── Audit Trail
├── Report Generation
├── Log Retention Policy
├── Log Export
└── Anomaly Detection (optional)
```

**4.12 Offline Module**
```
├── IndexedDB/SQLite Sync
├── Queue Management
├── Conflict Resolution
├── Network Status Monitoring
├── Background Sync
└── Offline Indicators
```

---

## 5. PAGE LIST

### Authentication Pages
```
1. Login Page
   ├── Username input (Bengali support)
   ├── Password input
   ├── "Remember me" checkbox
   ├── Offline login fallback
   ├── Failed attempt counter
   └── Forgot password link

2. Offline Mode Indicator
   └── Network status banner
```

### Dashboard Pages
```
3. Admin Dashboard
   ├── Quick stats (Total unions, active users, recent reports)
   ├── Monthly status summary
   ├── Recent activity feed
   ├── Quick action buttons
   ├── System health indicators
   └── Shortcuts to admin functions

4. Union User Dashboard
   ├── Assigned union info
   ├── Current month status
   ├── Available reports (P1-P10)
   ├── Recent reports entered
   ├── Quick action buttons
   └── Submission checklist
```

### Selection Pages
```
5. Union Selection Page
   ├── Union dropdown (admin)
   ├── Union auto-selected (union user)
   └── Search/filter unions

6. Month/Year Selection Page
   ├── Month selector (combobox)
   ├── Year selector (number input)
   ├── Period status badge
   ├── "Open Month" button (admin)
   ├── "Close Month" button (admin)
   └── Calendar view (optional)
```

### Report Pages
```
7-16. Report Pages (P1-P10)
    Each includes:
    ├── Report header (Union, Month, Year)
    ├── Report table (exact Excel structure)
    ├── Data entry cells (editable)
    ├── Formula cells (read-only)
    ├── Row/column headers
    ├── Merged cell support
    ├── Save button
    ├── Reset button
    ├── Previous/Next report buttons
    ├── Print button
    ├── PDF export button
    └── Status indicator

17. Report Validator
    ├── Validation results
    ├── Error highlighting
    └── Fix suggestions
```

### Admin Pages
```
18. User Management
    ├── User table/list
    ├── Add User button → User Form
    ├── Edit User → User Form
    ├── Delete User → Confirm Dialog
    ├── User status toggle
    ├── Reset password action
    ├── Filter by role
    ├── Filter by union
    └── Export users

19. Union Management
    ├── Union table/list
    ├── Add Union button → Union Form
    ├── Edit Union → Union Form
    ├── Delete Union → Confirm Dialog
    ├── Union status toggle
    ├── View union users
    └── Export unions

20. Monthly Control
    ├── Period grid (Union × Month/Year)
    ├── Status badges (Open/Closed/Finalized)
    ├── Open month action
    ├── Close month action
    ├── Reopen month action
    ├── Finalize month action
    ├── Period history
    └── Carry-forward log

21. Backup & Restore
    ├── Backup list
    ├── Create backup button
    ├── Auto-backup status
    ├── Restore button → Confirm → Progress
    ├── Backup details (date, size, verified)
    ├── Delete backup button
    ├── Backup integrity check
    └── Restore history

22. Activity Log
    ├── Log table (paginated)
    ├── Filter by action
    ├── Filter by user
    ├── Filter by resource
    ├── Filter by date range
    ├── Search logs
    ├── Export logs
    └── Log viewer (detailed view)

23. System Settings
    ├── App settings
    ├── Database maintenance
    ├── Password policy
    ├── Backup schedule
    ├── Language selection
    ├── Theme selection
    ├── Export app data
    └── Clear cache
```

### Search Pages
```
24. Global Search
    ├── Search input
    ├── Advanced filter panel
    ├── Filter by union
    ├── Filter by month/year
    ├── Filter by report
    ├── Search results table
    ├── Result count
    └── Quick export

25. Report History
    ├── Timeline view (optional)
    ├── Previous submissions
    ├── Version comparison
    ├── Revert to version (admin)
    └── Audit trail
```

### Print/Export Pages
```
26. Print Preview
    ├── Report preview
    ├── Page setup controls
    ├── Margin adjustment
    ├── Scale adjustment
    ├── Print button
    └── Cancel

27. PDF Export Dialog
    ├── Export options
    ├── Filename input
    ├── Format selection (single/all pages)
    ├── Quality setting
    └── Export button
```

---

## 6. COMPONENT LIST

### Layout Components
```
MainLayout
├── Header
│   ├── Logo
│   ├── App Title
│   ├── User Menu
│   ├── Notification Bell
│   ├── Network Status Indicator
│   └── Language Selector
├── Sidebar
│   ├── Navigation Menu
│   ├── Union Selector (if applicable)
│   ├── Month/Year Info
│   └── Logout Button
└── Footer
    ├── Version Info
    ├── Support Link
    └── Last Sync Time
```

### Form Components
```
Input                   -- Text/Number input with validation
Dropdown                -- Select with search support
DatePicker              -- Bengali calendar support
Checkbox                -- Toggle
RadioButton             -- Single select
TextArea                -- Multi-line input
FileUpload              -- File picker
PasswordInput           -- Masked input
SearchInput             -- Real-time search with suggestions
NumericInput            -- Number formatting with step
CurrencyInput           -- Currency formatting
```

### Report Components
```
ReportTemplate          -- Base template (P1-P10)
├── ReportHeader        -- Report title, union, month/year
├── ReportTable         -- Main data grid
│   ├── DataCell        -- Editable cell
│   ├── FormulaCell     -- Read-only formula output
│   ├── HeaderCell      -- Row/column header
│   └── MergedCell      -- Merged cell support
├── ReportFooter        -- Totals, signature area
└── ReportToolbar       -- Save, Print, Export buttons

ReportValidator         -- Validation result display
ReportPrinter           -- Print-specific formatting
```

### Data Grid Components
```
Table
├── Header Row
├── Data Rows
├── Pagination
├── Sort
├── Filter
├── Selection (checkboxes)
├── Resizable Columns
├── Sticky Headers
├── Row Highlighting
└── Export

DataCell
├── Input type detection
├── Validation real-time
├── Dropdown inline
├── Date picker inline
└── Save on blur
```

### Dialog/Modal Components
```
Modal                   -- Generic modal
ConfirmDialog           -- Yes/No confirmation
AlertDialog             -- Alert message
FormDialog              -- Form in modal
ProgressDialog          -- Progress indicator
LoadingDialog           -- Loading message
ErrorDialog             -- Error message with details
FileDialog              -- File picker
```

### Common Components
```
Button                  -- Primary, secondary, danger variants
Button Group            -- Multiple buttons
Badge                   -- Status badge
Tag                     -- Removable tag
Chip                    -- Compact data
Toast                   -- Notification (top-right)
Alert                   -- Alert box (inline)
ProgressBar             -- Linear progress
Spinner                 -- Loading spinner
Skeleton                -- Content placeholder
Breadcrumb              -- Navigation path
Pagination              -- Table pagination
Card                    -- Container with shadow
Divider                 -- Visual separator
Avatar                  -- User avatar
StatusIndicator         -- Online/offline/etc
ToolTip                 -- Hover information
```

### Bengali-Specific Components
```
BengaliInput            -- Bengali text input with IME support
BengaliDatePicker       -- Bengali calendar
BengaliNumerals         -- Convert numerals to Bengali
BengaliTextDisplay      -- Proper Bengali rendering
BengaliKeyboard         -- Virtual keyboard (optional)
```

---

## 7. DATA FLOW

### Authentication Flow
```
User clicks "Login"
    ↓
Frontend: Capture username + password
    ↓
Validate input (frontend)
    ↓
Send POST /api/auth/login
    ↓
Backend: Hash password, compare with DB
    ↓
If online:
    ├─ Create session token
    ├─ Store in DB
    └─ Return token + user info

If offline:
    └─ Use cached hash for verification

Frontend: Store token (session + IndexedDB)
    ↓
Redirect to Dashboard
```

### Report Data Entry Flow
```
User selects Union + Month/Year
    ↓
Frontend: GET /api/reports/{union}/{year}/{month}/{reportId}
    ↓
Backend: Query report_data table
    ↓
Return current values + schema + formulas
    ↓
Frontend: Render ReportTemplate with values
    ↓
User edits cell (input)
    ↓
Frontend: Validate input (client-side)
    ↓
User presses Save
    ↓
Frontend: Calculate formulas locally (if offline)
    ↓
POST /api/reports/{union}/{year}/{month}/{reportId}/data
    {
      cell_address: "B5",
      value: "123",
      updated_at: timestamp
    }
    ↓
Backend: Validate (server-side)
    ↓
Recalculate formulas (all dependent cells)
    ↓
UPDATE report_data table
    ↓
Log action in audit_log
    ↓
Return success + updated values
    ↓
Frontend: Display confirmation + refresh formulas
```

### Formula Calculation Flow
```
User enters value in editable cell
    ↓
Identify dependent formulas
    ↓
For each dependent cell:
    ├─ Resolve cell references (A1 → actual value)
    ├─ Parse formula
    ├─ Evaluate expression
    ├─ Store result
    └─ Cascade to next dependents

If circular reference detected:
    └─ Error: Circular dependency in formulas

Store all calculated values
    ↓
Return to frontend
```

### Monthly Workflow Flow
```
Admin clicks "Open Month"
    ↓
POST /api/monthly/open
    {
      union_id,
      year,
      month
    }
    ↓
Backend: Check if month already exists
    ↓
If NOT exists:
    ├─ Get previous month closing
    ├─ Create new monthly_control record
    ├─ For each report P1-P10:
    │   ├─ Carry forward relevant cells
    │   ├─ Insert into report_data
    │   └─ Log in carry_forward_log
    └─ Set status = 'open'

Return confirmation
    ↓
Union Users can now enter data
    ↓
Admin clicks "Close Month"
    ↓
POST /api/monthly/close
    ↓
Backend: Set status = 'closed'
    ↓
Admin clicks "Finalize"
    ↓
Backend:
    ├─ Verify all validations pass
    ├─ Lock all data (set is_protected)
    ├─ Set status = 'finalized'
    ├─ Record finalized_date + finalized_by
    └─ Log action

Next month's opening will carry forward this month's closing
```

### Search Flow
```
User enters search query
    ↓
Frontend: Query report_data table (offline/online)
    ↓
Filter by:
    ├─ Union (if union_user)
    ├─ Month/Year range
    ├─ Report ID
    └─ Cell value (fuzzy match)

Return matching rows
    ↓
Display in SearchResults page
    ↓
User can:
    ├─ View full report
    ├─ Export results
    └─ Delete (admin only)
```

### Backup/Restore Flow
```
Admin clicks "Create Backup"
    ↓
Backend:
    ├─ Close any connections
    ├─ Copy SQLite .db file
    ├─ ZIP the file
    ├─ Store in backups/ folder
    ├─ Record in backups table
    └─ Calculate checksum

Frontend: Show completion
    ↓
To Restore:
    ├─ User selects backup
    ├─ System confirms (irreversible warning)
    ├─ Create auto-backup first
    ├─ Replace current DB with backup
    ├─ Verify integrity
    └─ Restart app
```

### Offline Sync Flow
```
App detects internet connection lost
    ↓
Display "Offline Mode" banner
    ↓
User actions queue locally:
    ├─ GET requests → use cache
    ├─ POST/PUT/DELETE → queue in localStorage
    └─ Changes sync when online

When connection restored:
    ├─ Send queued requests one-by-one
    ├─ Conflict resolution (server wins OR user chooses)
    ├─ Update local cache
    ├─ Clear queue
    └─ Remove "Offline" banner
```

---

## 8. SECURITY MODEL

### Authentication & Authorization
```
Layer 1: Password Security
├─ Bcrypt hashing (12 rounds)
├─ No plaintext storage
├─ Minimum 8 characters (policy configurable)
├─ No common passwords (optional)
└─ Password reset requires email verification (future)

Layer 2: Session Management
├─ Token-based (JWT OR session ID)
├─ Token expiration (24 hours default)
├─ Token refresh mechanism
├─ Secure cookie storage (HttpOnly, Secure, SameSite)
└─ Logout clears token

Layer 3: Role-Based Access Control (RBAC)
├─ Admin
│   ├─ Full system access
│   ├─ User/union management
│   ├─ Month control
│   └─ Backup/restore
│
└─ Union User
    ├─ Assigned union only
    ├─ Open months only
    ├─ Editable cells only
    └─ No formula modification

Layer 4: Data-Level Access Control
├─ Union isolation (SQL WHERE union_id = current_user.union_id)
├─ Month lock (can't edit finalized months)
├─ Cell protection (formula cells read-only)
└─ Admin override (with audit logging)

Layer 5: Permission Middleware
├─ Every API endpoint checks:
│   ├─ Valid token
│   ├─ User role
│   ├─ Resource ownership (union_id match)
│   ├─ Month status
│   └─ Cell protection status
│
└─ Deny if any check fails → HTTP 403 Forbidden
```

### Data Protection
```
At Rest:
├─ SQLite database (local file)
├─ Backup files (ZIP in user directory)
├─ Optional: Encrypt database file (SQLCipher)
└─ Optional: Encrypt backups

In Transit:
├─ Local only (no network by default)
├─ If future cloud: HTTPS + TLS 1.3
└─ Sensitive data: encrypted payload

Input Validation:
├─ Frontend: Type checking + HTML escaping
├─ Backend: Strict validation
│   ├─ Whitelist allowed values
│   ├─ Reject invalid cell references
│   ├─ SQL injection prevention (parameterized queries)
│   ├─ XSS prevention (output encoding)
│   └─ CSRF tokens (if applicable)
└─ Formula validation (no code execution)
```

### Audit & Compliance
```
Audit Log captures:
├─ User ID + action
├─ Resource modified + old/new values
├─ Timestamp + IP
├─ Union + report context
└─ Status (success/failure)

Retention:
├─ Keep audit logs: minimum 3 years (configurable)
├─ Archive old logs
├─ Allow export for compliance
└─ Immutable log writes

Reporting:
├─ Who changed what, when
├─ Union access pattern
├─ Failed login attempts
├─ Admin overrides
└─ Sensitive data access
```

### Protection Zones
```
Protected Cells:
├─ Formula cells (locked after open month)
├─ Calculation cells
├─ Headers/footers
├─ Merged groups
└─ System controls

Editable Zones:
├─ Data input cells only
├─ Allowed by role + month status
├─ With validation rules
└─ Logged in audit

Forbidden Actions:
├─ Modify formulas
├─ Change report structure
├─ Delete finalized data (without admin override)
├─ Access another union's data
└─ Bypass monthly lock
```

---

## 9. BACKUP STRATEGY

### Backup Types
```
1. Manual Backup
   └─ User clicks "Create Backup"

2. Automatic Backup (Optional)
   ├─ Before finalize month
   ├─ Before restore
   ├─ Weekly (configurable)
   └─ Daily at midnight

3. Scheduled Backup (Future)
   └─ Cron job or scheduler
```

### Backup Contents
```
Full Database Backup:
├─ users table
├─ unions table
├─ monthly_control table
├─ report_data table (all data)
├─ carry_forward_log
├─ audit_log
├─ backups table (metadata)
└─ settings table

Additional:
├─ App version
├─ Backup date/time
├─ Created by (user)
├─ File integrity checksum
└─ Compression (ZIP format)
```

### Backup File Structure
```
backup_[timestamp]_[union_id]_[checksum].zip
├─ database.db                  (SQLite database copy)
├─ metadata.json                (Backup info)
│   {
│     "backup_id": "...",
│     "timestamp": "2024-01-15T10:30:00Z",
│     "app_version": "1.0.0",
│     "created_by": "admin_user_id",
│     "database_version": "3",
│     "file_count": 1,
│     "total_records": 5000,
│     "integrity_check": "PASSED",
│     "notes": "Pre-finalize backup for Jan 2024"
│   }
├─ README.txt                   (Instructions)
└─ checksum.sha256              (Verification)
```

### Backup Location
```
Windows Desktop:
├─ Primary: %APPDATA%/UnionReportApp/backups/
├─ Fallback: C:/Users/[user]/Documents/UnionReportBackups/
└─ Configurable: Settings → Backup path

Mobile:
├─ Primary: App private storage
└─ Optional: Cloud backup (future)
```

### Restoration Process
```
1. Select backup from list
2. Verify backup integrity (checksum)
3. Create safety backup of current DB
4. Show confirmation dialog with warnings:
   ├─ "All current data will be replaced"
   ├─ "Backup was created on [date]"
   ├─ "Cannot undo after restore"
   └─ "Continue?"
5. If confirmed:
   ├─ Stop all app processes
   ├─ Replace database file
   ├─ Verify database integrity
   ├─ Restart app
   └─ Log restore action
6. If failed:
   ├─ Restore safety backup
   └─ Show error message
```

### Backup Verification
```
Integrity Checks:
├─ File exists + readable
├─ ZIP extractable
├─ Checksum matches
├─ SQL database openable
├─ All required tables present
├─ No corrupted records
└─ Metadata valid

Automated:
├─ Before restore (mandatory)
├─ After backup creation (automatic)
├─ Scheduled verification (weekly - optional)
└─ Report status: PASSED / WARNING / FAILED
```

---

## 10. TESTING STRATEGY

### Unit Tests
```
Test Coverage:
├─ Formula calculations (95%+)
├─ Validation rules (100%)
├─ Date/time utilities (100%)
├─ Crypto functions (100%)
├─ String/Bengali utilities (95%)
└─ Permission checks (100%)

Tools:
├─ Vitest (fast, TypeScript)
├─ Jest (compatibility)
└─ Testing Library (components)

Structure:
└─ tests/unit/
    ├─ services/
    ├─ utils/
    ├─ formulas/
    └─ __tests__/ (spec files)

Example Test:
├─ Given: Formula "=SUM(A1:A10)"
├─ When: Cells A1-A10 have values 1-10
├─ Then: Result should be 55
└─ Coverage: Edge cases (empty cells, text, negative, null)
```

### Integration Tests
```
Test Scenarios:
├─ Login workflow (offline + online)
├─ Report data entry → save → formula calculation
├─ Monthly open → enter → close → finalize
├─ Carry forward (Jul closing → Aug opening)
├─ User/union management (CRUD)
├─ Backup creation → restore → verify
├─ Search (by union, month, cell value)
├─ Permission enforcement (union isolation)
└─ Audit logging (every action recorded)

Database:
├─ Use test database (separate .db)
├─ Setup/teardown for each test
├─ Seed with sample data
└─ Verify final state
```

### End-to-End (E2E) Tests
```
Test Flows:
├─ Admin User:
│   ├─ Login → Create union → Create user → Assign user
│   ├─ Open month → Verify monthly_control
│   ├─ Finalize month → Lock data
│   └─ Create backup → Restore
│
├─ Union User:
│   ├─ Login → View assigned union
│   ├─ Select month → View reports
│   ├─ Enter data in P1-P10 → Save
│   ├─ Verify formulas calculate
│   └─ Print/Export PDF
│
└─ Edge Cases:
    ├─ Offline → Go online → Sync
    ├─ Finalize closed month → Error
    ├─ Modify formula cell → Rejected
    └─ Delete union with active data → Warning

Tools:
├─ Cypress OR Playwright
├─ Electron Spectron (desktop)
└─ Headless browser

Environment:
├─ Test database
├─ Sample unions + users
├─ Multiple months
└─ Various data states
```

### Performance Tests
```
Benchmarks:
├─ Report rendering: < 500ms
├─ Formula calculation (P1-P10): < 200ms
├─ Save operation: < 1s
├─ Search (1000 records): < 500ms
├─ Backup (100K records): < 5s
├─ Restore: < 10s
└─ Print preview: < 2s

Load Testing:
├─ 1000 concurrent local queries
├─ Database size up to 100MB
├─ 10 years of monthly data
└─ Memory usage monitoring

Tools:
├─ Lighthouse (frontend perf)
├─ Artillery (load)
└─ Chrome DevTools (profiling)
```

### Security Tests
```
Test Cases:
├─ SQL injection attempts → Rejected
├─ XSS payloads in input → Escaped
├─ CSRF (if applicable) → Token validation
├─ Unauthorized API access → 403 Forbidden
├─ Access other union's data → Blocked
├─ Modify finalized month → Rejected
├─ Bypass login → Failed
├─ Formula code execution → Prevented
└─ Weak password → Rejected

Tools:
├─ OWASP ZAP (automated scanning)
├─ Manual penetration testing
└─ Password strength validator
```

### Compatibility Tests
```
Platforms:
├─ Windows 10, 11, Server (desktop)
├─ Chrome, Edge, Firefox (web)
├─ Android 10+ (mobile)
├─ iOS 14+ (mobile)

Database:
├─ SQLite 3.40+
├─ Corrupt database recovery
└─ Version migration

Reports:
├─ All P1-P10 visual match
├─ Print output (A4 landscape)
├─ PDF rendering (all fonts)
└─ Excel export (formula preservation)
```

### Regression Tests
```
Test Suite:
├─ Critical paths (login, report save, finalize)
├─ Previous bug fixes (prevent re-occurrence)
├─ Formula calculations (verify accuracy)
└─ Monthly workflow (complete cycle)

Automation:
├─ Run before every release
├─ CI/CD pipeline integration
└─ Track pass/fail rate

Reports:
├─ Test results summary
├─ Coverage report
├─ Performance metrics
└─ Known issues
```

### Test Execution Plan
```
Development (Developer):
├─ Unit tests: on every commit (pre-commit hook)
├─ Lint: on every commit
└─ Manual: before push

Pre-Release:
├─ Full unit test suite
├─ Integration tests (offline + online)
├─ E2E tests (all critical flows)
├─ Performance tests
├─ Security scan
├─ Compatibility check
└─ Manual QA (smoke test)

Production (Post-Release):
├─ Monitoring (error rates, performance)
├─ User feedback
├─ Regression if issues found
└─ Patch release
```

---

## SUMMARY TABLE

| Aspect | Choice | Rationale |
|--------|--------|-----------|
| **Frontend** | React 18 + TypeScript + Vite | Modern, fast, type-safe, offline-capable |
| **Backend** | Node.js + Express + Electron | Unified JavaScript stack, desktop deployment |
| **Database** | SQLite (better-sqlite3) | Lightweight, embedded, no server, perfect for offline |
| **Desktop** | Electron | Cross-platform desktop, native look/feel |
| **Mobile** | React Native + Web responsive | Code sharing, native performance |
| **State** | Zustand | Lightweight, offline-syncing capability |
| **Styling** | Tailwind CSS | Utility-first, print-friendly, responsive |
| **Backup** | ZIP archives | Portable, compressible, verifiable |
| **Security** | bcrypt + JWT + RBAC | Industry standard, auditable, zero-trust |
| **Audit** | PostgreSQL/SQLite logging | Immutable record keeping, compliance-ready |
| **Testing** | Vitest + Cypress + Jest | Fast, comprehensive, industry-standard |

---

## NEXT STEPS

### Phase 0: Excel Audit
```
1. Open original Excel workbook
2. Complete EXCEL_AUDIT_REPORT.md
   ├─ Every sheet, row, column, merged cell
   ├─ Every formula with cell address
   ├─ Every validation rule
   ├─ Every dropdown source
   ├─ Every button/macro
   └─ Every print setting
3. Resolve UNKNOWN register
4. Approval → Proceed to Phase 1
```

### Phase 1: Specification Freeze
```
1. Review architecture against audit
2. Confirm technology choices
3. Finalize database schema
4. Lock component interface definitions
5. Create API contract document
```

### Phase 2-10: Implementation
```
(Following the development phases in MASTER_SPECIFICATION section 35)
```

---

## ARCHITECTURE APPROVAL CHECKLIST

- [ ] Technology stack approved
- [ ] Folder structure approved
- [ ] Database schema approved
- [ ] Security model reviewed
- [ ] Data flow understood
- [ ] Module list complete
- [ ] Component list finalized
- [ ] Testing strategy accepted
- [ ] Excel audit is ready (Phase 0)
- [ ] Ready to proceed to Phase 1

---

**END OF ARCHITECTURE DOCUMENT**

*Version: 1.0 (Specification Phase)*
*Last Updated: 2024-01-15*
*Status: READY FOR REVIEW - NO CODE WRITTEN YET*
