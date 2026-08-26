import { randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { AuthError } from "./errors.ts";
import type { Session } from "./types.ts";

export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function mapSession(row: Session): Session {
  return {
    id: row.id,
    user_id: row.user_id,
    created_at: row.created_at,
    expires_at: row.expires_at,
    revoked_at: row.revoked_at,
  };
}

export function createSession(
  db: DatabaseSync,
  userId: string,
  options: { now?: Date; ttlMs?: number } = {},
): Session {
  const now = options.now ?? new Date();
  const ttlMs = options.ttlMs ?? SESSION_TTL_MS;
  const session: Session = {
    id: randomBytes(32).toString("hex"),
    user_id: userId,
    created_at: now.toISOString(),
    expires_at: new Date(now.getTime() + ttlMs).toISOString(),
    revoked_at: null,
  };

  db.prepare(
    `INSERT INTO sessions (id, user_id, created_at, expires_at, revoked_at)
     VALUES (?, ?, ?, ?, NULL)`,
  ).run(session.id, session.user_id, session.created_at, session.expires_at);

  return session;
}

export function getSession(db: DatabaseSync, sessionId: string): Session | null {
  const row = db
    .prepare(
      `SELECT id, user_id, created_at, expires_at, revoked_at
       FROM sessions WHERE id = ?`,
    )
    .get(sessionId) as Session | undefined;

  return row ? mapSession(row) : null;
}

export function revokeSession(
  db: DatabaseSync,
  sessionId: string,
  options: { now?: Date } = {},
): Session {
  const session = getSession(db, sessionId);
  if (!session) {
    throw new AuthError("NOT_FOUND", "Session not found");
  }

  const revokedAt = (options.now ?? new Date()).toISOString();
  db.prepare("UPDATE sessions SET revoked_at = ? WHERE id = ?").run(
    revokedAt,
    sessionId,
  );

  return { ...session, revoked_at: revokedAt };
}

export function revokeSessionsForUser(
  db: DatabaseSync,
  userId: string,
  options: { now?: Date; exceptSessionId?: string } = {},
): number {
  const revokedAt = (options.now ?? new Date()).toISOString();
  if (options.exceptSessionId) {
    const result = db
      .prepare(
        `UPDATE sessions
         SET revoked_at = ?
         WHERE user_id = ? AND revoked_at IS NULL AND id != ?`,
      )
      .run(revokedAt, userId, options.exceptSessionId);
    return Number(result.changes);
  }

  const result = db
    .prepare(
      `UPDATE sessions
       SET revoked_at = ?
       WHERE user_id = ? AND revoked_at IS NULL`,
    )
    .run(revokedAt, userId);
  return Number(result.changes);
}

export function isSessionActive(
  session: Session,
  options: { now?: Date } = {},
): boolean {
  if (session.revoked_at) {
    return false;
  }

  const now = options.now ?? new Date();
  return Date.parse(session.expires_at) > now.getTime();
}

export function requireActiveSession(
  db: DatabaseSync,
  sessionId: string,
  options: { now?: Date } = {},
): Session {
  const session = getSession(db, sessionId);
  if (!session) {
    throw new AuthError("UNAUTHORIZED", "Not authenticated");
  }
  if (!isSessionActive(session, options)) {
    throw new AuthError("SESSION_EXPIRED", "Session is not active");
  }
  return session;
}
