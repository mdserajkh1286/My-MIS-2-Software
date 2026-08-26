-- Domain tables from MASTER_SPECIFICATION.md §13, §22, §23.
-- schema_migrations is owned by the migration runner.

PRAGMA foreign_keys = OFF;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'union_user')),
  union_id TEXT,
  status TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT,
  updated_by TEXT,
  FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT,
  FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE unions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT,
  updated_by TEXT,
  FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT,
  FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE users__with_union_fk (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'union_user')),
  union_id TEXT,
  status TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT,
  updated_by TEXT,
  FOREIGN KEY (union_id) REFERENCES unions (id) ON DELETE RESTRICT,
  FOREIGN KEY (created_by) REFERENCES users__with_union_fk (id) ON DELETE RESTRICT,
  FOREIGN KEY (updated_by) REFERENCES users__with_union_fk (id) ON DELETE RESTRICT
) STRICT;

INSERT INTO users__with_union_fk
SELECT
  id,
  username,
  role,
  union_id,
  status,
  password_hash,
  created_at,
  updated_at,
  created_by,
  updated_by
FROM users;

DROP TABLE users;

ALTER TABLE users__with_union_fk RENAME TO users;

CREATE TABLE reporting_periods (
  id TEXT PRIMARY KEY,
  union_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  previous_month INTEGER CHECK (
    previous_month IS NULL
    OR (previous_month >= 1 AND previous_month <= 12)
  ),
  previous_closing TEXT,
  opening TEXT,
  closing TEXT,
  status TEXT NOT NULL,
  auto_flow INTEGER NOT NULL DEFAULT 1 CHECK (auto_flow IN (0, 1)),
  finalized_at TEXT,
  finalized_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT,
  updated_by TEXT,
  FOREIGN KEY (union_id) REFERENCES unions (id) ON DELETE RESTRICT,
  FOREIGN KEY (finalized_by) REFERENCES users (id) ON DELETE RESTRICT,
  FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT,
  FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE RESTRICT,
  UNIQUE (union_id, year, month)
) STRICT;

CREATE TABLE report_data (
  id TEXT PRIMARY KEY,
  union_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  report_id TEXT NOT NULL CHECK (
    report_id IN ('P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10')
  ),
  cell_identifier TEXT NOT NULL,
  value TEXT,
  data_type TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT,
  updated_by TEXT,
  FOREIGN KEY (union_id) REFERENCES unions (id) ON DELETE RESTRICT,
  FOREIGN KEY (union_id, year, month) REFERENCES reporting_periods (union_id, year, month) ON DELETE RESTRICT,
  FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT,
  FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE RESTRICT,
  UNIQUE (union_id, year, month, report_id, cell_identifier)
) STRICT;

CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  union_id TEXT,
  report_id TEXT,
  record_id TEXT,
  old_value TEXT,
  new_value TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT,
  FOREIGN KEY (union_id) REFERENCES unions (id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE backups (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  backup_type TEXT NOT NULL CHECK (backup_type IN ('manual', 'automatic', 'pre_restore')),
  file_path TEXT NOT NULL,
  integrity_checksum TEXT NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT,
  FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) STRICT;

PRAGMA foreign_keys = ON;
