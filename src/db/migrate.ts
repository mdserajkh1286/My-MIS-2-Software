import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { DatabaseSync } from "node:sqlite";
import type { SchemaMigration } from "./types.ts";

const CREATE_MIGRATIONS_TABLE = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL
) STRICT;
`;

export function resolveMigrationsDir(explicitDir?: string): string {
  if (explicitDir) {
    return explicitDir;
  }

  const fromCwd = join(process.cwd(), "migrations");
  if (existsSync(fromCwd)) {
    return fromCwd;
  }

  return join(dirname(fileURLToPath(import.meta.url)), "../../migrations");
}

function parseVersion(fileName: string): number {
  const match = /^(\d+)_/.exec(fileName);
  if (!match) {
    throw new Error(`Migration file must start with a version number: ${fileName}`);
  }
  return Number.parseInt(match[1], 10);
}

export function listMigrationFiles(migrationsDir: string): string[] {
  return readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort((a, b) => parseVersion(a) - parseVersion(b) || a.localeCompare(b));
}

export function getAppliedMigrations(
  db: DatabaseSync
): SchemaMigration[] {
  const table = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'"
    )
    .get() as unknown;

  if (!table) {
    return [];
  }

  return db
    .prepare(
      "SELECT version, name, applied_at FROM schema_migrations ORDER BY version ASC"
    )
    .all() as unknown as SchemaMigration[];
}

export function getSchemaVersion(db: DatabaseSync): number {
  const applied = getAppliedMigrations(db);

  if (applied.length === 0) {
    return 0;
  }

  return applied[applied.length - 1].version;
}

export function migrate(
  db: DatabaseSync,
  migrationsDir = resolveMigrationsDir(),
): SchemaMigration[] {
  db.exec(CREATE_MIGRATIONS_TABLE);

  const appliedVersions = new Set(
    getAppliedMigrations(db).map((row) => row.version),
  );
  const files = listMigrationFiles(migrationsDir);

  for (const fileName of files) {
    const version = parseVersion(fileName);
    if (appliedVersions.has(version)) {
      continue;
    }

    const sql = readFileSync(join(migrationsDir, fileName), "utf8");
    const appliedAt = new Date().toISOString();

    // SQLite ignores PRAGMA foreign_keys inside a transaction.
    db.exec("PRAGMA foreign_keys = OFF;");
    db.exec("BEGIN");
    try {
      db.exec(sql);
      db.prepare(
        "INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)",
      ).run(version, fileName, appliedAt);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      db.exec("PRAGMA foreign_keys = ON;");
      throw error;
    }
    db.exec("PRAGMA foreign_keys = ON;");
  }

  return getAppliedMigrations(db);
}