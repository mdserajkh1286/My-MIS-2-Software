import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  foreignKeysEnabled,
  getAppliedMigrations,
  getSchemaVersion,
  listMigrationFiles,
  migrate,
  openDatabase,
  resolveMigrationsDir,
} from "../../src/db/index.ts";
import { openMigratedDatabase } from "./helpers.ts";

describe("migrations", () => {
  it("applies numbered SQL files in order and records them", () => {
    const db = openDatabase(":memory:");
    expect(getSchemaVersion(db)).toBe(0);

    const applied = migrate(db);
    expect(applied.map((row) => row.version)).toEqual([1, 2, 3]);
    expect(applied.map((row) => row.name)).toEqual([
      "001_initial_schema.sql",
      "002_indexes.sql",
      "003_sessions.sql",
    ]);
    expect(getSchemaVersion(db)).toBe(3);
    db.close();
  });

  it("is idempotent when migrate runs again", () => {
    const db = openMigratedDatabase();
    const first = getAppliedMigrations(db);
    migrate(db);
    const second = getAppliedMigrations(db);

    expect(second).toEqual(first);
    expect(
      (
        db.prepare("SELECT COUNT(*) AS count FROM schema_migrations").get() as {
          count: number;
        }
      ).count,
    ).toBe(3);
    db.close();
  });

  it("applies only a new migration file on later runs", () => {
    const dir = mkdtempSync(join(tmpdir(), "union-migrations-"));
    writeFileSync(join(dir, "001_one.sql"), "CREATE TABLE one (id TEXT PRIMARY KEY) STRICT;");
    writeFileSync(
      join(dir, "002_two.sql"),
      "CREATE TABLE two (id TEXT PRIMARY KEY) STRICT;",
    );

    const db = openDatabase(":memory:");
    migrate(db, dir);
    expect(getSchemaVersion(db)).toBe(2);

    writeFileSync(
      join(dir, "003_three.sql"),
      "CREATE TABLE three (id TEXT PRIMARY KEY) STRICT;",
    );
    migrate(db, dir);

    expect(getSchemaVersion(db)).toBe(3);
    expect(
      db
        .prepare(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'three'",
        )
        .get(),
    ).toEqual({ name: "three" });
    db.close();
  });

  it("leaves foreign keys enabled after migrate", () => {
    const db = openMigratedDatabase();
    expect(foreignKeysEnabled(db)).toBe(true);
    db.close();
  });

  it("lists repository migration files with numeric prefixes", () => {
    const files = listMigrationFiles(resolveMigrationsDir());
    expect(files[0]).toBe("001_initial_schema.sql");
    expect(files[1]).toBe("002_indexes.sql");
    expect(files[2]).toBe("003_sessions.sql");
  });
});
