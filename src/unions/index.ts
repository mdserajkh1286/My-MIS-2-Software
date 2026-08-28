import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { AuthError, assertPermission, getAuthenticatedUser, Permission } from "../auth/index.ts";
import type { Union } from "../db/index.ts";

export function listAccessibleUnions(db: DatabaseSync, sessionId: string): Union[] {
  const user = getAuthenticatedUser(db, sessionId);
  if (user.role === "union_user") {
    if (!user.union_id) return [];
    return db.prepare("SELECT * FROM unions WHERE id = ? ORDER BY name ASC").all(user.union_id) as unknown as Union[];
  }
  return db.prepare("SELECT * FROM unions ORDER BY name ASC").all() as unknown as Union[];
}

export function createUnion(db: DatabaseSync, sessionId: string, name: string): Union {
  const actor = getAuthenticatedUser(db, sessionId);
  assertPermission(actor, Permission.ManageUnions);
  if (name.trim().length === 0) throw new AuthError("VALIDATION", "Union name is required");
  const id = randomUUID();
  const now = new Date().toISOString();
  try {
    db.prepare("INSERT INTO unions (id, name, status, created_at, updated_at, created_by, updated_by) VALUES (?, ?, 'active', ?, ?, ?, ?)")
      .run(id, name.trim(), now, now, actor.id, actor.id);
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) throw new AuthError("VALIDATION", "Union name already exists");
    throw error;
  }
  db.prepare("INSERT INTO audit_log (id, user_id, action, union_id, report_id, record_id, old_value, new_value, created_at) VALUES (?, ?, 'create_union', ?, NULL, ?, NULL, ?, ?)")
    .run(randomUUID(), actor.id, id, id, JSON.stringify({ name: name.trim() }), now);
  return db.prepare("SELECT * FROM unions WHERE id = ?").get(id) as unknown as Union;
}
