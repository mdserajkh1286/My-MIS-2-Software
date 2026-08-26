import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

export function openDatabase(filePath: string): DatabaseSync {
  if (filePath !== ":memory:") {
    mkdirSync(dirname(filePath), { recursive: true });
  }

  const db = new DatabaseSync(filePath, {
    enableForeignKeyConstraints: true,
  });
  db.exec("PRAGMA foreign_keys = ON;");
  return db;
}

export function foreignKeysEnabled(db: DatabaseSync): boolean {
  const row = db.prepare("PRAGMA foreign_keys").get() as {
    foreign_keys: number;
  };
  return row.foreign_keys === 1;
}

export function checkIntegrity(db: DatabaseSync): boolean {
  const row = db.prepare("PRAGMA integrity_check").get() as {
    integrity_check: string;
  };
  return row.integrity_check === "ok";
}
