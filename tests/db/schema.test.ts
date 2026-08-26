import { describe, expect, it } from "vitest";
import { checkIntegrity, foreignKeysEnabled } from "../../src/db/index.ts";
import {
  insertAdmin,
  insertPeriod,
  insertUnion,
  insertUnionUser,
  NOW,
  openMigratedDatabase,
} from "./helpers.ts";

const REQUIRED_TABLES = [
  "schema_migrations",
  "users",
  "unions",
  "reporting_periods",
  "report_data",
  "audit_log",
  "backups",
  "sessions",
];

describe("database schema", () => {
  it("creates required tables with foreign keys enabled", () => {
    const db = openMigratedDatabase();
    const tables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      )
      .all() as { name: string }[];

    expect(tables.map((row) => row.name).sort()).toEqual(
      [...REQUIRED_TABLES].sort(),
    );
    expect(foreignKeysEnabled(db)).toBe(true);
    expect(checkIntegrity(db)).toBe(true);
    db.close();
  });

  it("stores users, unions, periods, report cells, and audit rows with timestamps and user ids", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);
    const unionId = insertUnion(db, adminId);
    const userId = insertUnionUser(db, unionId, adminId);
    insertPeriod(db, unionId, adminId);

    db.prepare(
      `INSERT INTO report_data (
        id, union_id, year, month, report_id, cell_identifier, value, data_type,
        created_at, updated_at, created_by, updated_by
      ) VALUES ('cell-1', ?, 2026, 8, 'P1', 'B5', '12', 'number', ?, ?, ?, ?)`,
    ).run(unionId, NOW, NOW, userId, userId);

    db.prepare(
      `INSERT INTO audit_log (
        id, user_id, action, union_id, report_id, record_id, old_value, new_value, created_at
      ) VALUES ('audit-1', ?, 'edit', ?, 'P1', 'cell-1', NULL, '12', ?)`,
    ).run(userId, unionId, NOW);

    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as {
      union_id: string;
      created_at: string;
      updated_at: string;
      created_by: string;
    };
    expect(user.union_id).toBe(unionId);
    expect(user.created_at).toBe(NOW);
    expect(user.updated_at).toBe(NOW);
    expect(user.created_by).toBe(adminId);

    const period = db
      .prepare("SELECT previous_month, opening, auto_flow FROM reporting_periods")
      .get() as {
      previous_month: number;
      opening: string;
      auto_flow: number;
    };
    expect(period.previous_month).toBe(7);
    expect(period.opening).toBe("100");
    expect(period.auto_flow).toBe(1);

    const audit = db.prepare("SELECT * FROM audit_log").get() as {
      old_value: string | null;
      new_value: string;
    };
    expect(audit.old_value).toBeNull();
    expect(audit.new_value).toBe("12");
    db.close();
  });

  it("has MASTER_SPECIFICATION entity columns, audit timestamps, and user ids", () => {
    const db = openMigratedDatabase();

    expect(tableColumns(db, "users")).toEqual([
      "id",
      "username",
      "role",
      "union_id",
      "status",
      "password_hash",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ]);
    expect(tableColumns(db, "unions")).toEqual([
      "id",
      "name",
      "status",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ]);
    expect(tableColumns(db, "reporting_periods")).toEqual([
      "id",
      "union_id",
      "year",
      "month",
      "previous_month",
      "previous_closing",
      "opening",
      "closing",
      "status",
      "auto_flow",
      "finalized_at",
      "finalized_by",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ]);
    expect(tableColumns(db, "report_data")).toEqual([
      "id",
      "union_id",
      "year",
      "month",
      "report_id",
      "cell_identifier",
      "value",
      "data_type",
      "created_at",
      "updated_at",
      "created_by",
      "updated_by",
    ]);
    expect(tableColumns(db, "audit_log")).toEqual([
      "id",
      "user_id",
      "action",
      "union_id",
      "report_id",
      "record_id",
      "old_value",
      "new_value",
      "created_at",
    ]);
    expect(tableColumns(db, "backups")).toEqual([
      "id",
      "version",
      "backup_type",
      "file_path",
      "integrity_checksum",
      "created_at",
      "created_by",
    ]);

    expect(primaryKey(db, "users")).toEqual(["id"]);
    expect(primaryKey(db, "unions")).toEqual(["id"]);
    expect(primaryKey(db, "reporting_periods")).toEqual(["id"]);
    expect(primaryKey(db, "report_data")).toEqual(["id"]);
    expect(primaryKey(db, "audit_log")).toEqual(["id"]);
    expect(primaryKey(db, "backups")).toEqual(["id"]);
    expect(primaryKey(db, "schema_migrations")).toEqual(["version"]);

    expect(foreignKeys(db, "users")).toEqual(
      expect.arrayContaining([
        { table: "unions", from: "union_id", to: "id" },
        { table: "users", from: "created_by", to: "id" },
        { table: "users", from: "updated_by", to: "id" },
      ]),
    );
    expect(foreignKeys(db, "unions")).toEqual(
      expect.arrayContaining([
        { table: "users", from: "created_by", to: "id" },
        { table: "users", from: "updated_by", to: "id" },
      ]),
    );
    expect(foreignKeys(db, "reporting_periods")).toEqual(
      expect.arrayContaining([
        { table: "unions", from: "union_id", to: "id" },
        { table: "users", from: "finalized_by", to: "id" },
        { table: "users", from: "created_by", to: "id" },
        { table: "users", from: "updated_by", to: "id" },
      ]),
    );
    expect(foreignKeys(db, "report_data")).toEqual(
      expect.arrayContaining([
        { table: "unions", from: "union_id", to: "id" },
        { table: "reporting_periods", from: "union_id", to: "union_id" },
        { table: "reporting_periods", from: "year", to: "year" },
        { table: "reporting_periods", from: "month", to: "month" },
        { table: "users", from: "created_by", to: "id" },
        { table: "users", from: "updated_by", to: "id" },
      ]),
    );
    expect(foreignKeys(db, "audit_log")).toEqual(
      expect.arrayContaining([
        { table: "users", from: "user_id", to: "id" },
        { table: "unions", from: "union_id", to: "id" },
      ]),
    );
    expect(foreignKeys(db, "backups")).toEqual(
      expect.arrayContaining([{ table: "users", from: "created_by", to: "id" }]),
    );

    db.close();
  });

  it("allows an admin with no union assignment", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);
    const row = db.prepare("SELECT union_id FROM users WHERE id = ?").get(adminId) as {
      union_id: string | null;
    };
    expect(row.union_id).toBeNull();
    db.close();
  });
});

function tableColumns(db: ReturnType<typeof openMigratedDatabase>, table: string): string[] {
  return (
    db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]
  ).map((row) => row.name);
}

function primaryKey(db: ReturnType<typeof openMigratedDatabase>, table: string): string[] {
  return (
    db.prepare(`PRAGMA table_info(${table})`).all() as {
      name: string;
      pk: number;
    }[]
  )
    .filter((row) => row.pk > 0)
    .sort((a, b) => a.pk - b.pk)
    .map((row) => row.name);
}

function foreignKeys(
  db: ReturnType<typeof openMigratedDatabase>,
  table: string,
): { table: string; from: string; to: string }[] {
  return (
    db.prepare(`PRAGMA foreign_key_list(${table})`).all() as {
      table: string;
      from: string;
      to: string;
    }[]
  ).map((row) => ({ table: row.table, from: row.from, to: row.to }));
}
