import { describe, expect, it } from "vitest";
import {
  AuthError,
  SESSION_TTL_MS,
  bootstrapAdmin,
  createSession,
  getSession,
  isSessionActive,
  requireActiveSession,
  revokeSession,
  revokeSessionsForUser,
} from "../../src/auth/index.ts";
import { openMigratedDatabase } from "../db/helpers.ts";

describe("createSession", () => {
  it("stores a session for the user with an expiry", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    const now = new Date("2026-08-24T15:00:00.000Z");
    const session = createSession(db, admin.id, { now, ttlMs: SESSION_TTL_MS });

    expect(session.user_id).toBe(admin.id);
    expect(session.revoked_at).toBeNull();
    expect(session.expires_at).toBe("2026-08-25T15:00:00.000Z");
    db.close();
  });
});

describe("getSession", () => {
  it("returns the session by id or null", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    const session = createSession(db, admin.id);
    expect(getSession(db, session.id)?.id).toBe(session.id);
    expect(getSession(db, "missing")).toBeNull();
    db.close();
  });
});

describe("isSessionActive", () => {
  it("is false when revoked or expired", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    const now = new Date("2026-08-24T15:00:00.000Z");
    const session = createSession(db, admin.id, { now, ttlMs: 1000 });

    expect(isSessionActive(session, { now })).toBe(true);
    expect(
      isSessionActive(session, { now: new Date(now.getTime() + 2000) }),
    ).toBe(false);
    const revoked = revokeSession(db, session.id, { now });
    expect(isSessionActive(revoked, { now })).toBe(false);
    db.close();
  });
});

describe("requireActiveSession", () => {
  it("throws when the session is missing or expired", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    const now = new Date("2026-08-24T15:00:00.000Z");
    const session = createSession(db, admin.id, { now, ttlMs: 1000 });

    expect(requireActiveSession(db, session.id, { now }).id).toBe(session.id);
    expect(() => requireActiveSession(db, "missing")).toThrowError(AuthError);
    expect(() =>
      requireActiveSession(db, session.id, {
        now: new Date(now.getTime() + 2000),
      }),
    ).toThrowError(AuthError);
    db.close();
  });
});

describe("revokeSession", () => {
  it("marks a session revoked", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    const session = createSession(db, admin.id);
    const revoked = revokeSession(db, session.id);
    expect(revoked.revoked_at).toBeTruthy();
    expect(getSession(db, session.id)?.revoked_at).toBe(revoked.revoked_at);
    db.close();
  });
});

describe("revokeSessionsForUser", () => {
  it("revokes all sessions except an optional current session", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    const first = createSession(db, admin.id);
    const second = createSession(db, admin.id);
    const changed = revokeSessionsForUser(db, admin.id, {
      exceptSessionId: second.id,
    });
    expect(changed).toBe(1);
    expect(getSession(db, first.id)?.revoked_at).toBeTruthy();
    expect(getSession(db, second.id)?.revoked_at).toBeNull();
    db.close();
  });
});
