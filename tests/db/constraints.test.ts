import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  insertAdmin,
  insertPeriod,
  insertUnion,
  insertUnionUser,
  NOW,
  openMigratedDatabase,
} from "./helpers.ts";

describe("primary keys, unique keys, and foreign keys", () => {
  it("rejects duplicate primary keys", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db, { id: "admin-1", username: "admin" });

    expect(() =>
      insertAdmin(db, { id: adminId, username: "admin-2" }),
    ).toThrow();
    db.close();
  });

  it("rejects duplicate usernames and union names", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db, { username: "admin" });
    insertUnion(db, adminId, { name: "ইউনিয়ন ১" });

    expect(() => insertAdmin(db, { username: "admin" })).toThrow();
    expect(() => insertUnion(db, adminId, { name: "ইউনিয়ন ১" })).toThrow();
    db.close();
  });

  it("rejects a union_user assigned to a missing union", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);

    expect(() =>
      insertUnionUser(db, "missing-union", adminId),
    ).toThrow();
    db.close();
  });

  it("rejects report data for a missing reporting period", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);
    const unionId = insertUnion(db, adminId);

    expect(() =>
      db
        .prepare(
          `INSERT INTO report_data (
            id, union_id, year, month, report_id, cell_identifier, value, data_type,
            created_at, updated_at, created_by, updated_by
          ) VALUES (?, ?, 2026, 8, 'P1', 'A1', '1', 'number', ?, ?, ?, ?)`,
        )
        .run(randomUUID(), unionId, NOW, NOW, adminId, adminId),
    ).toThrow();
    db.close();
  });

  it("rejects a second period for the same union, year, and month", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);
    const unionId = insertUnion(db, adminId);
    insertPeriod(db, unionId, adminId, { year: 2026, month: 8 });

    expect(() =>
      insertPeriod(db, unionId, adminId, { year: 2026, month: 8 }),
    ).toThrow();
    db.close();
  });

  it("rejects invalid report pages, months, and roles", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);
    const unionId = insertUnion(db, adminId);
    insertPeriod(db, unionId, adminId, { year: 2026, month: 8 });

    expect(() =>
      db
        .prepare(
          `INSERT INTO users (
            id, username, role, union_id, status, password_hash,
            created_at, updated_at, created_by, updated_by
          ) VALUES (?, 'bad-role', 'superadmin', NULL, 'active', 'x', ?, ?, NULL, NULL)`,
        )
        .run(randomUUID(), NOW, NOW),
    ).toThrow();

    expect(() =>
      insertPeriod(db, unionId, adminId, { year: 2026, month: 13 }),
    ).toThrow();

    expect(() =>
      db
        .prepare(
          `INSERT INTO report_data (
            id, union_id, year, month, report_id, cell_identifier, value, data_type,
            created_at, updated_at, created_by, updated_by
          ) VALUES (?, ?, 2026, 8, 'P11', 'A1', '1', 'number', ?, ?, ?, ?)`,
        )
        .run(randomUUID(), unionId, NOW, NOW, adminId, adminId),
    ).toThrow();
    db.close();
  });

  it("rejects deleting a union that still has reporting periods", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);
    const unionId = insertUnion(db, adminId);
    insertPeriod(db, unionId, adminId);

    expect(() =>
      db.prepare("DELETE FROM unions WHERE id = ?").run(unionId),
    ).toThrow();
    db.close();
  });

  it("allows the same cell identifier in different unions or months", () => {
    const db = openMigratedDatabase();
    const adminId = insertAdmin(db);
    const unionA = insertUnion(db, adminId, { name: "A" });
    const unionB = insertUnion(db, adminId, { name: "B" });
    insertPeriod(db, unionA, adminId, { year: 2026, month: 8 });
    insertPeriod(db, unionB, adminId, { year: 2026, month: 8 });
    insertPeriod(db, unionA, adminId, { year: 2026, month: 9, previous_month: 8 });

    const insertCell = (
      unionId: string,
      month: number,
      id: string,
    ): void => {
      db.prepare(
        `INSERT INTO report_data (
          id, union_id, year, month, report_id, cell_identifier, value, data_type,
          created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, 2026, ?, 'P1', 'B5', '1', 'number', ?, ?, ?, ?)`,
      ).run(id, unionId, month, NOW, NOW, adminId, adminId);
    };

    insertCell(unionA, 8, "c1");
    insertCell(unionB, 8, "c2");
    insertCell(unionA, 9, "c3");

    expect(
      (
        db.prepare("SELECT COUNT(*) AS count FROM report_data").get() as {
          count: number;
        }
      ).count,
    ).toBe(3);

    expect(() => insertCell(unionA, 8, "c4")).toThrow();
    db.close();
  });
});
