import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { migrate, openDatabase } from "../../src/db/index.ts";

export const NOW = "2026-08-24T15:00:00.000Z";

export function openMigratedDatabase(filePath = ":memory:"): DatabaseSync {
  const db = openDatabase(filePath);
  migrate(db);
  return db;
}

export function insertAdmin(
  db: DatabaseSync,
  overrides: { id?: string; username?: string } = {},
): string {
  const id = overrides.id ?? randomUUID();
  db.prepare(
    `INSERT INTO users (
      id, username, role, union_id, status, password_hash,
      created_at, updated_at, created_by, updated_by
    ) VALUES (?, ?, 'admin', NULL, 'active', 'hashed-password', ?, ?, NULL, NULL)`,
  ).run(id, overrides.username ?? `admin-${id.slice(0, 8)}`, NOW, NOW);
  return id;
}

export function insertUnion(
  db: DatabaseSync,
  createdBy: string,
  overrides: { id?: string; name?: string } = {},
): string {
  const id = overrides.id ?? randomUUID();
  db.prepare(
    `INSERT INTO unions (
      id, name, status, created_at, updated_at, created_by, updated_by
    ) VALUES (?, ?, 'active', ?, ?, ?, ?)`,
  ).run(
    id,
    overrides.name ?? `ইউনিয়ন-${id.slice(0, 8)}`,
    NOW,
    NOW,
    createdBy,
    createdBy,
  );
  return id;
}

export function insertUnionUser(
  db: DatabaseSync,
  unionId: string,
  createdBy: string,
  overrides: { id?: string; username?: string } = {},
): string {
  const id = overrides.id ?? randomUUID();
  db.prepare(
    `INSERT INTO users (
      id, username, role, union_id, status, password_hash,
      created_at, updated_at, created_by, updated_by
    ) VALUES (?, ?, 'union_user', ?, 'active', 'hashed-password', ?, ?, ?, ?)`,
  ).run(
    id,
    overrides.username ?? `user-${id.slice(0, 8)}`,
    unionId,
    NOW,
    NOW,
    createdBy,
    createdBy,
  );
  return id;
}

export function insertPeriod(
  db: DatabaseSync,
  unionId: string,
  createdBy: string,
  overrides: {
    id?: string;
    year?: number;
    month?: number;
    previous_month?: number | null;
    previous_closing?: string | null;
    opening?: string | null;
    closing?: string | null;
    status?: string;
  } = {},
): string {
  const id = overrides.id ?? randomUUID();
  db.prepare(
    `INSERT INTO reporting_periods (
      id, union_id, year, month, previous_month, previous_closing,
      opening, closing, status, auto_flow, finalized_at, finalized_by,
      created_at, updated_at, created_by, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NULL, NULL, ?, ?, ?, ?)`,
  ).run(
    id,
    unionId,
    overrides.year ?? 2026,
    overrides.month ?? 8,
    overrides.previous_month ?? 7,
    overrides.previous_closing ?? "100",
    overrides.opening ?? "100",
    overrides.closing ?? null,
    overrides.status ?? "open",
    NOW,
    NOW,
    createdBy,
    createdBy,
  );
  return id;
}
