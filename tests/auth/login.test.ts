import { describe, expect, it } from "vitest";
import {
  AuthError,
  bootstrapAdmin,
  changePassword,
  createUser,
  disableUser,
  getAuthenticatedUser,
  login,
  logout,
  requireActiveSession,
  requireActiveUser,
} from "../../src/auth/index.ts";
import { insertUnion } from "../db/helpers.ts";
import { openMigratedDatabase } from "../db/helpers.ts";

describe("bootstrapAdmin", () => {
  it("creates the first admin and refuses a second bootstrap", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    expect(admin.role).toBe("admin");
    expect(admin.union_id).toBeNull();
    const stored = db
      .prepare("SELECT password_hash FROM users WHERE id = ?")
      .get(admin.id) as { password_hash: string };
    expect(stored.password_hash).not.toContain("admin-pass");

    await expect(
      bootstrapAdmin(db, { username: "other", password: "other-pass" }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    db.close();
  });
});

describe("login", () => {
  it("returns a public user and session for a valid active account", async () => {
    const db = openMigratedDatabase();
    await bootstrapAdmin(db, { username: "admin", password: "admin-pass" });
    const result = await login(db, "admin", "admin-pass");

    expect(result.user.username).toBe("admin");
    expect(result.user).not.toHaveProperty("password_hash");
    expect(result.session.user_id).toBe(result.user.id);
    db.close();
  });

  it("rejects a wrong password, unknown user, and disabled user", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    const adminSession = await login(db, "admin", "admin-pass");
    const unionId = insertUnion(db, admin.id, { name: "ইউনিয়ন ১" });
    const unionUser = await createUser(db, adminSession.session.id, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });

    await expect(login(db, "admin", "wrong")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });
    await expect(login(db, "missing", "admin-pass")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });

    await disableUser(db, adminSession.session.id, unionUser.id);
    await expect(login(db, "field-user", "user-pass")).rejects.toMatchObject({
      code: "USER_DISABLED",
    });
    db.close();
  });
});

describe("logout", () => {
  it("revokes the session so it cannot be reused", async () => {
    const db = openMigratedDatabase();
    await bootstrapAdmin(db, { username: "admin", password: "admin-pass" });
    const { session } = await login(db, "admin", "admin-pass");
    logout(db, session.id);
    expect(() => requireActiveSession(db, session.id)).toThrowError(AuthError);
    db.close();
  });
});

describe("getAuthenticatedUser", () => {
  it("returns the user for an active session", async () => {
    const db = openMigratedDatabase();
    await bootstrapAdmin(db, { username: "admin", password: "admin-pass" });
    const { session, user } = await login(db, "admin", "admin-pass");
    expect(getAuthenticatedUser(db, session.id).id).toBe(user.id);
    db.close();
  });
});

describe("requireActiveUser", () => {
  it("throws when the user is missing or disabled", async () => {
    const db = openMigratedDatabase();
    const admin = await bootstrapAdmin(db, {
      username: "admin",
      password: "admin-pass",
    });
    expect(requireActiveUser(db, admin.id).id).toBe(admin.id);
    expect(() => requireActiveUser(db, "missing")).toThrowError(AuthError);
    db.close();
  });
});

describe("changePassword", () => {
  it("updates the hash, keeps the current session, and requires the current password", async () => {
    const db = openMigratedDatabase();
    await bootstrapAdmin(db, { username: "admin", password: "admin-pass" });
    const first = await login(db, "admin", "admin-pass");
    const second = await login(db, "admin", "admin-pass");

    await expect(
      changePassword(db, first.session.id, "wrong", "new-pass"),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });

    await changePassword(db, first.session.id, "admin-pass", "new-pass");
    expect(getAuthenticatedUser(db, first.session.id).username).toBe("admin");
    expect(() => requireActiveSession(db, second.session.id)).toThrowError(
      AuthError,
    );
    await expect(login(db, "admin", "admin-pass")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });
    await expect(login(db, "admin", "new-pass")).resolves.toMatchObject({
      user: { username: "admin" },
    });
    db.close();
  });
});
