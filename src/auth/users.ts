import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { User, UserRole } from "../db/types.ts";
import { AuthError } from "./errors.ts";
import { hashPassword } from "./password.ts";
import { Permission, assertPermission } from "./permissions.ts";
import { requireActiveSession, revokeSessionsForUser } from "./session.ts";
import { USER_STATUS, type PublicUser } from "./types.ts";

type UserRow = User;

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    union_id: row.union_id,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: row.created_by,
    updated_by: row.updated_by,
  };
}

export function getUserById(db: DatabaseSync, userId: string): PublicUser | null {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as
    | UserRow
    | undefined;
  return row ? toPublicUser(row) : null;
}

export function getUserByUsername(
  db: DatabaseSync,
  username: string,
): UserRow | null {
  const row = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username) as UserRow | undefined;
  return row ?? null;
}

export function requireActiveUser(db: DatabaseSync, userId: string): PublicUser {
  const user = getUserById(db, userId);
  if (!user) {
    throw new AuthError("NOT_FOUND", "User not found");
  }
  if (user.status !== USER_STATUS.active) {
    throw new AuthError("USER_DISABLED", "User is disabled");
  }
  return user;
}

function requireAdminActor(db: DatabaseSync, sessionId: string): PublicUser {
  const session = requireActiveSession(db, sessionId);
  const actor = requireActiveUser(db, session.user_id);
  assertPermission(actor, Permission.ManageUsers);
  return actor;
}

function unionExists(db: DatabaseSync, unionId: string): boolean {
  const row = db
    .prepare("SELECT id FROM unions WHERE id = ?")
    .get(unionId) as { id: string } | undefined;
  return Boolean(row);
}

function validateRoleAssignment(
  db: DatabaseSync,
  role: UserRole,
  unionId: string | null,
): void {
  if (role === "admin" && unionId !== null) {
    throw new AuthError("VALIDATION", "Admin users cannot be assigned to a union");
  }
  if (role === "union_user") {
    if (!unionId) {
      throw new AuthError("VALIDATION", "Union users must be assigned to a union");
    }
    if (!unionExists(db, unionId)) {
      throw new AuthError("VALIDATION", "Union not found");
    }
  }
}

function insertAudit(
  db: DatabaseSync,
  options: {
    userId: string;
    action: string;
    recordId?: string | null;
    oldValue?: string | null;
    newValue?: string | null;
  },
): void {
  db.prepare(
    `INSERT INTO audit_log (
      id, user_id, action, union_id, report_id, record_id, old_value, new_value, created_at
    ) VALUES (?, ?, ?, NULL, NULL, ?, ?, ?, ?)`,
  ).run(
    randomUUID(),
    options.userId,
    options.action,
    options.recordId ?? null,
    options.oldValue ?? null,
    options.newValue ?? null,
    new Date().toISOString(),
  );
}

export async function bootstrapAdmin(
  db: DatabaseSync,
  options: { username: string; password: string },
): Promise<PublicUser> {
  const count = (
    db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }
  ).count;
  if (count > 0) {
    throw new AuthError("FORBIDDEN", "Initial admin already exists");
  }
  if (options.username.length === 0) {
    throw new AuthError("VALIDATION", "Username is required");
  }

  const now = new Date().toISOString();
  const id = randomUUID();
  const passwordHash = await hashPassword(options.password);

  db.prepare(
    `INSERT INTO users (
      id, username, role, union_id, status, password_hash,
      created_at, updated_at, created_by, updated_by
    ) VALUES (?, ?, 'admin', NULL, ?, ?, ?, ?, NULL, NULL)`,
  ).run(id, options.username, USER_STATUS.active, passwordHash, now, now);

  const user = getUserById(db, id);
  if (!user) {
    throw new AuthError("NOT_FOUND", "User not found");
  }
  return user;
}

export async function createUser(
  db: DatabaseSync,
  sessionId: string,
  options: {
    username: string;
    password: string;
    role: UserRole;
    unionId: string | null;
  },
): Promise<PublicUser> {
  const actor = requireAdminActor(db, sessionId);
  if (options.username.length === 0) {
    throw new AuthError("VALIDATION", "Username is required");
  }
  validateRoleAssignment(db, options.role, options.unionId);

  const now = new Date().toISOString();
  const id = randomUUID();
  const passwordHash = await hashPassword(options.password);

  try {
    db.prepare(
      `INSERT INTO users (
        id, username, role, union_id, status, password_hash,
        created_at, updated_at, created_by, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      options.username,
      options.role,
      options.unionId,
      USER_STATUS.active,
      passwordHash,
      now,
      now,
      actor.id,
      actor.id,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("UNIQUE")) {
      throw new AuthError("VALIDATION", "Username already exists");
    }
    throw error;
  }

  insertAudit(db, {
    userId: actor.id,
    action: "create_user",
    recordId: id,
    newValue: JSON.stringify({
      username: options.username,
      role: options.role,
      union_id: options.unionId,
    }),
  });

  const user = getUserById(db, id);
  if (!user) {
    throw new AuthError("NOT_FOUND", "User not found");
  }
  return user;
}

export function listUsers(db: DatabaseSync, sessionId: string): PublicUser[] {
  requireAdminActor(db, sessionId);
  const rows = db
    .prepare("SELECT * FROM users ORDER BY username ASC")
   .all() as unknown as UserRow[];
  return rows.map(toPublicUser);
}

export function updateUser(
  db: DatabaseSync,
  sessionId: string,
  userId: string,
  patch: { username?: string; role?: UserRole; unionId?: string | null },
): PublicUser {
  const actor = requireAdminActor(db, sessionId);
  const existing = getUserById(db, userId);
  if (!existing) {
    throw new AuthError("NOT_FOUND", "User not found");
  }

  const username = patch.username ?? existing.username;
  const role = patch.role ?? existing.role;
  const unionId = patch.unionId === undefined ? existing.union_id : patch.unionId;
  if (username.length === 0) {
    throw new AuthError("VALIDATION", "Username is required");
  }
  validateRoleAssignment(db, role, unionId);

  const now = new Date().toISOString();
  try {
    db.prepare(
      `UPDATE users
       SET username = ?, role = ?, union_id = ?, updated_at = ?, updated_by = ?
       WHERE id = ?`,
    ).run(username, role, unionId, now, actor.id, userId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("UNIQUE")) {
      throw new AuthError("VALIDATION", "Username already exists");
    }
    throw error;
  }

  insertAudit(db, {
    userId: actor.id,
    action: "update_user",
    recordId: userId,
    oldValue: JSON.stringify(existing),
    newValue: JSON.stringify({ username, role, union_id: unionId }),
  });

  const updated = getUserById(db, userId);
  if (!updated) {
    throw new AuthError("NOT_FOUND", "User not found");
  }
  return updated;
}

export function assignUserToUnion(
  db: DatabaseSync,
  sessionId: string,
  userId: string,
  unionId: string,
): PublicUser {
  return updateUser(db, sessionId, userId, { unionId });
}

export function disableUser(
  db: DatabaseSync,
  sessionId: string,
  userId: string,
): PublicUser {
  const actor = requireAdminActor(db, sessionId);
  if (actor.id === userId) {
    throw new AuthError("VALIDATION", "Cannot disable the current admin");
  }

  const existing = getUserById(db, userId);
  if (!existing) {
    throw new AuthError("NOT_FOUND", "User not found");
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users SET status = ?, updated_at = ?, updated_by = ? WHERE id = ?`,
  ).run(USER_STATUS.disabled, now, actor.id, userId);
  revokeSessionsForUser(db, userId, { now: new Date(now) });

  insertAudit(db, {
    userId: actor.id,
    action: "disable_user",
    recordId: userId,
    oldValue: existing.status,
    newValue: USER_STATUS.disabled,
  });

  const updated = getUserById(db, userId);
  if (!updated) {
    throw new AuthError("NOT_FOUND", "User not found");
  }
  return updated;
}

export async function setUserPassword(
  db: DatabaseSync,
  sessionId: string,
  userId: string,
  newPassword: string,
): Promise<void> {
  const actor = requireAdminActor(db, sessionId);
  const existing = getUserById(db, userId);
  if (!existing) {
    throw new AuthError("NOT_FOUND", "User not found");
  }

  const passwordHash = await hashPassword(newPassword);
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users SET password_hash = ?, updated_at = ?, updated_by = ? WHERE id = ?`,
  ).run(passwordHash, now, actor.id, userId);
  revokeSessionsForUser(db, userId);

  insertAudit(db, {
    userId: actor.id,
    action: "set_user_password",
    recordId: userId,
  });
}

