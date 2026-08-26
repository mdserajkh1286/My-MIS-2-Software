import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { AuthError } from "./errors.ts";
import { hashPassword, verifyPassword } from "./password.ts";
import {
  createSession,
  requireActiveSession,
  revokeSession,
  revokeSessionsForUser,
} from "./session.ts";
import type { AuthResult, PublicUser } from "./types.ts";
import { USER_STATUS } from "./types.ts";
import { getUserById, getUserByUsername, requireActiveUser } from "./users.ts";

function insertAudit(
  db: DatabaseSync,
  userId: string,
  action: string,
  recordId: string | null = null,
): void {
  db.prepare(
    `INSERT INTO audit_log (
      id, user_id, action, union_id, report_id, record_id, old_value, new_value, created_at
    ) VALUES (?, ?, ?, NULL, NULL, ?, NULL, NULL, ?)`,
  ).run(randomUUID(), userId, action, recordId, new Date().toISOString());
}

export async function login(
  db: DatabaseSync,
  username: string,
  password: string,
): Promise<AuthResult> {
  const row = getUserByUsername(db, username);
  if (!row) {
    throw new AuthError("INVALID_CREDENTIALS", "Invalid username or password");
  }

  const matches = await verifyPassword(password, row.password_hash);
  if (!matches) {
    throw new AuthError("INVALID_CREDENTIALS", "Invalid username or password");
  }

  if (row.status !== USER_STATUS.active) {
    throw new AuthError("USER_DISABLED", "User is disabled");
  }

  const user = getUserById(db, row.id);
  if (!user) {
    throw new AuthError("NOT_FOUND", "User not found");
  }

  const session = createSession(db, user.id);
  insertAudit(db, user.id, "login", session.id);
  return { user, session };
}

export function logout(db: DatabaseSync, sessionId: string): void {
  const session = requireActiveSession(db, sessionId);
  revokeSession(db, sessionId);
  insertAudit(db, session.user_id, "logout", sessionId);
}

export function getAuthenticatedUser(
  db: DatabaseSync,
  sessionId: string,
): PublicUser {
  const session = requireActiveSession(db, sessionId);
  return requireActiveUser(db, session.user_id);
}

export async function changePassword(
  db: DatabaseSync,
  sessionId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const session = requireActiveSession(db, sessionId);
  const row = getUserByUsername(
    db,
    getAuthenticatedUser(db, sessionId).username,
  );
  if (!row) {
    throw new AuthError("NOT_FOUND", "User not found");
  }

  const matches = await verifyPassword(currentPassword, row.password_hash);
  if (!matches) {
    throw new AuthError("INVALID_CREDENTIALS", "Current password is incorrect");
  }

  const passwordHash = await hashPassword(newPassword);
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users SET password_hash = ?, updated_at = ?, updated_by = ? WHERE id = ?`,
  ).run(passwordHash, now, session.user_id, session.user_id);
  revokeSessionsForUser(db, session.user_id, { exceptSessionId: sessionId });
  insertAudit(db, session.user_id, "change_password", session.user_id);
}
