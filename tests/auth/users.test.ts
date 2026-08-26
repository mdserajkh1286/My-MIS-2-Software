import { describe, expect, it } from "vitest";
import {
  AuthError,
  assignUserToUnion,
  bootstrapAdmin,
  createUser,
  disableUser,
  getUserById,
  listUsers,
  login,
  requireActiveSession,
  setUserPassword,
  updateUser,
} from "../../src/auth/index.ts";
import { insertUnion } from "../db/helpers.ts";
import { openMigratedDatabase } from "../db/helpers.ts";

async function adminContext() {
  const db = openMigratedDatabase();
  const admin = await bootstrapAdmin(db, {
    username: "admin",
    password: "admin-pass",
  });
  const { session } = await login(db, "admin", "admin-pass");
  const unionId = insertUnion(db, admin.id, { name: "ইউনিয়ন ১" });
  return { db, admin, sessionId: session.id, unionId };
}

describe("createUser", () => {
  it("lets an admin create a union user without storing the plain password", async () => {
    const { db, sessionId, unionId } = await adminContext();
    const created = await createUser(db, sessionId, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });

    expect(created.role).toBe("union_user");
    expect(created.union_id).toBe(unionId);
    const stored = db
      .prepare("SELECT password_hash FROM users WHERE id = ?")
      .get(created.id) as { password_hash: string };
    expect(stored.password_hash).not.toBe("user-pass");
    expect(stored.password_hash.startsWith("scrypt:")).toBe(true);
    db.close();
  });

  it("rejects union users creating accounts and invalid role assignments", async () => {
    const { db, sessionId, unionId } = await adminContext();
    const field = await createUser(db, sessionId, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });
    const fieldLogin = await login(db, "field-user", "user-pass");

    await expect(
      createUser(db, fieldLogin.session.id, {
        username: "other",
        password: "other-pass",
        role: "union_user",
        unionId,
      }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    await expect(
      createUser(db, sessionId, {
        username: "no-union",
        password: "user-pass",
        role: "union_user",
        unionId: null,
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    await expect(
      createUser(db, sessionId, {
        username: "admin-union",
        password: "admin-pass-2",
        role: "admin",
        unionId,
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    expect(field.id).toBeTruthy();
    db.close();
  });
});

describe("listUsers", () => {
  it("returns public user records for admins only", async () => {
    const { db, sessionId, unionId } = await adminContext();
    await createUser(db, sessionId, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });
    const users = listUsers(db, sessionId);
    expect(users.map((row) => row.username).sort()).toEqual([
      "admin",
      "field-user",
    ]);
    expect(users[0]).not.toHaveProperty("password_hash");

    const fieldLogin = await login(db, "field-user", "user-pass");
    expect(() => listUsers(db, fieldLogin.session.id)).toThrowError(AuthError);
    db.close();
  });
});

describe("getUserById", () => {
  it("returns a public user or null", async () => {
    const { db, admin } = await adminContext();
    expect(getUserById(db, admin.id)?.username).toBe("admin");
    expect(getUserById(db, "missing")).toBeNull();
    db.close();
  });
});

describe("updateUser", () => {
  it("lets an admin rename a user", async () => {
    const { db, sessionId, unionId } = await adminContext();
    const created = await createUser(db, sessionId, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });
    const updated = updateUser(db, sessionId, created.id, {
      username: "renamed-user",
    });
    expect(updated.username).toBe("renamed-user");
    db.close();
  });
});

describe("assignUserToUnion", () => {
  it("moves a union user to another union", async () => {
    const { db, admin, sessionId, unionId } = await adminContext();
    const otherUnion = insertUnion(db, admin.id, { name: "ইউনিয়ন ২" });
    const created = await createUser(db, sessionId, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });
    const assigned = assignUserToUnion(db, sessionId, created.id, otherUnion);
    expect(assigned.union_id).toBe(otherUnion);
    db.close();
  });
});

describe("disableUser", () => {
  it("disables the account, revokes sessions, and blocks self-disable", async () => {
    const { db, admin, sessionId, unionId } = await adminContext();
    const created = await createUser(db, sessionId, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });
    const fieldLogin = await login(db, "field-user", "user-pass");
    const disabled = disableUser(db, sessionId, created.id);
    expect(disabled.status).toBe("disabled");
    expect(() => requireActiveSession(db, fieldLogin.session.id)).toThrowError(
      AuthError,
    );
    expect(() => disableUser(db, sessionId, admin.id)).toThrowError(AuthError);
    db.close();
  });
});

describe("setUserPassword", () => {
  it("lets an admin reset a password without knowing the old one", async () => {
    const { db, sessionId, unionId } = await adminContext();
    await createUser(db, sessionId, {
      username: "field-user",
      password: "user-pass",
      role: "union_user",
      unionId,
    });
    const field = await login(db, "field-user", "user-pass");
    await setUserPassword(db, sessionId, field.user.id, "reset-pass");
    expect(() => requireActiveSession(db, field.session.id)).toThrowError(
      AuthError,
    );
    await expect(login(db, "field-user", "user-pass")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });
    await expect(login(db, "field-user", "reset-pass")).resolves.toMatchObject({
      user: { username: "field-user" },
    });
    db.close();
  });
});
