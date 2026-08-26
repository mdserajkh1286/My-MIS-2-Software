import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { backup as sqliteBackup } from "node:sqlite";
import type { DatabaseSync } from "node:sqlite";
import { checkIntegrity, openDatabase } from "./connection.ts";
import { getSchemaVersion } from "./migrate.ts";
import type { BackupRecord, BackupType } from "./types.ts";

export function checksumPath(backupFilePath: string): string {
  return `${backupFilePath}.sha256`;
}

export function hashFile(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

export function verifyBackupIntegrity(
  backupFilePath: string,
  expectedChecksum?: string,
): string {
  if (!existsSync(backupFilePath)) {
    throw new Error(`Backup file not found: ${backupFilePath}`);
  }

  const actual = hashFile(backupFilePath);
  const sidecarPath = checksumPath(backupFilePath);
  const sidecar = existsSync(sidecarPath)
    ? readFileSync(sidecarPath, "utf8").trim()
    : undefined;
  const expected = expectedChecksum ?? sidecar;

  if (!expected) {
    throw new Error("No integrity checksum available for backup verification");
  }
  if (actual !== expected) {
    throw new Error("Backup integrity check failed");
  }

  return actual;
}

function insertBackupRow(
  db: DatabaseSync,
  record: Omit<BackupRecord, "created_at"> & { created_at?: string },
): BackupRecord {
  const createdAt = record.created_at ?? new Date().toISOString();
  db.prepare(
    `INSERT INTO backups (
      id, version, backup_type, file_path, integrity_checksum, created_at, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    record.id,
    record.version,
    record.backup_type,
    record.file_path,
    record.integrity_checksum,
    createdAt,
    record.created_by,
  );

  return {
    ...record,
    created_at: createdAt,
  };
}

export async function createBackup(options: {
  db: DatabaseSync;
  backupFilePath: string;
  type: BackupType;
  createdBy: string | null;
}): Promise<BackupRecord> {
  mkdirSync(dirname(options.backupFilePath), { recursive: true });
  await sqliteBackup(options.db, options.backupFilePath);

  const checksum = hashFile(options.backupFilePath);
  writeFileSync(checksumPath(options.backupFilePath), checksum, "utf8");

  return insertBackupRow(options.db, {
    id: randomUUID(),
    version: String(getSchemaVersion(options.db)),
    backup_type: options.type,
    file_path: options.backupFilePath,
    integrity_checksum: checksum,
    created_by: options.createdBy,
  });
}

export async function restoreBackup(options: {
  currentDb: DatabaseSync;
  currentDbPath: string;
  backupFilePath: string;
  restoredBy: string | null;
  expectedChecksum?: string;
}): Promise<DatabaseSync> {
  if (options.currentDbPath === ":memory:") {
    throw new Error("Cannot restore over an in-memory database");
  }

  verifyBackupIntegrity(options.backupFilePath, options.expectedChecksum);

  const preRestorePath = `${options.currentDbPath}.pre-restore.db`;
  await createBackup({
    db: options.currentDb,
    backupFilePath: preRestorePath,
    type: "pre_restore",
    createdBy: options.restoredBy,
  });

  options.currentDb.close();

  try {
    copyFileSync(options.backupFilePath, options.currentDbPath);
    rmSync(`${options.currentDbPath}-wal`, { force: true });
    rmSync(`${options.currentDbPath}-shm`, { force: true });
  } catch (error) {
    copyFileSync(preRestorePath, options.currentDbPath);
    throw error;
  }

  const restored = openDatabase(options.currentDbPath);
  if (!checkIntegrity(restored)) {
    restored.close();
    copyFileSync(preRestorePath, options.currentDbPath);
    throw new Error("Restored database failed integrity check");
  }

  return restored;
}
