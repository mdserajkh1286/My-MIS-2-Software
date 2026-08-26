import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createBackup,
  hashFile,
  restoreBackup,
  verifyBackupIntegrity,
} from "../../src/db/index.ts";
import {
  insertAdmin,
  insertUnion,
  openMigratedDatabase,
} from "./helpers.ts";

describe("backup support", () => {
  it("writes a backup file, checksum sidecar, and backups row", async () => {
    const dir = mkdtempSync(join(tmpdir(), "union-backup-"));
    const dbPath = join(dir, "app.db");
    const db = openMigratedDatabase(dbPath);
    const adminId = insertAdmin(db);
    insertUnion(db, adminId, { name: "ইউনিয়ন ১" });

    const backupPath = join(dir, "backup.db");
    const record = await createBackup({
      db,
      backupFilePath: backupPath,
      type: "manual",
      createdBy: adminId,
    });

    expect(record.backup_type).toBe("manual");
    expect(record.created_by).toBe(adminId);
    expect(record.version).toBe("3");
    expect(record.integrity_checksum).toBe(hashFile(backupPath));
    expect(verifyBackupIntegrity(backupPath)).toBe(record.integrity_checksum);

    const stored = db.prepare("SELECT * FROM backups WHERE id = ?").get(record.id) as {
      file_path: string;
      created_at: string;
    };
    expect(stored.file_path).toBe(backupPath);
    expect(stored.created_at).toBeTruthy();
    db.close();
  });

  it("creates a pre-restore backup and restores prior data", async () => {
    const dir = mkdtempSync(join(tmpdir(), "union-restore-"));
    const dbPath = join(dir, "app.db");
    let db = openMigratedDatabase(dbPath);
    const adminId = insertAdmin(db, { username: "admin" });
    insertUnion(db, adminId, { name: "kept-union" });

    const backupPath = join(dir, "backup.db");
    await createBackup({
      db,
      backupFilePath: backupPath,
      type: "automatic",
      createdBy: adminId,
    });

    insertUnion(db, adminId, { name: "added-after-backup" });
    expect(
      (
        db.prepare("SELECT COUNT(*) AS count FROM unions").get() as {
          count: number;
        }
      ).count,
    ).toBe(2);

    db = await restoreBackup({
      currentDb: db,
      currentDbPath: dbPath,
      backupFilePath: backupPath,
      restoredBy: adminId,
    });

    const names = (
      db.prepare("SELECT name FROM unions ORDER BY name").all() as {
        name: string;
      }[]
    ).map((row) => row.name);
    expect(names).toEqual(["kept-union"]);
    db.close();
  });

  it("rejects a backup whose checksum does not match", async () => {
    const dir = mkdtempSync(join(tmpdir(), "union-bad-backup-"));
    const dbPath = join(dir, "app.db");
    const db = openMigratedDatabase(dbPath);
    insertAdmin(db);

    const backupPath = join(dir, "backup.db");
    await createBackup({
      db,
      backupFilePath: backupPath,
      type: "manual",
      createdBy: null,
    });

    expect(() =>
      verifyBackupIntegrity(backupPath, "not-the-real-checksum"),
    ).toThrow(/integrity check failed/);
    db.close();
  });
});
