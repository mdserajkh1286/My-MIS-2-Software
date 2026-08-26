import { describe, expect, it } from "vitest";
import {
  AuthError,
  Permission,
  assertPermission,
  canAccessUnion,
  hasPermission,
} from "../../src/auth/index.ts";
import type { PublicUser } from "../../src/auth/index.ts";

function user(role: PublicUser["role"], unionId: string | null): PublicUser {
  return {
    id: "user-1",
    username: "sample",
    role,
    union_id: unionId,
    status: "active",
    created_at: "2026-08-24T15:00:00.000Z",
    updated_at: "2026-08-24T15:00:00.000Z",
    created_by: null,
    updated_by: null,
  };
}

describe("hasPermission", () => {
  it("gives admins system permissions and withholds formula and layout changes", () => {
    expect(hasPermission("admin", Permission.ManageUsers)).toBe(true);
    expect(hasPermission("admin", Permission.ManageUnions)).toBe(true);
    expect(hasPermission("admin", Permission.Backup)).toBe(true);
    expect(hasPermission("admin", Permission.AccessAnyUnion)).toBe(true);
    expect(hasPermission("admin", Permission.ChangeFormulas)).toBe(false);
    expect(hasPermission("admin", Permission.ChangeReportLayout)).toBe(false);
    expect(hasPermission("admin", Permission.ModifyProtectedTemplates)).toBe(
      false,
    );
  });

  it("limits union users to assigned-union data entry and output", () => {
    expect(hasPermission("union_user", Permission.EnterData)).toBe(true);
    expect(hasPermission("union_user", Permission.Print)).toBe(true);
    expect(hasPermission("union_user", Permission.ManageUsers)).toBe(false);
    expect(hasPermission("union_user", Permission.AccessAnyUnion)).toBe(false);
    expect(hasPermission("union_user", Permission.ChangeFormulas)).toBe(false);
    expect(hasPermission("union_user", Permission.ManageSystemSettings)).toBe(
      false,
    );
  });
});

describe("canAccessUnion", () => {
  it("allows admins any union and union users only their assignment", () => {
    expect(canAccessUnion(user("admin", null), "union-a")).toBe(true);
    expect(canAccessUnion(user("union_user", "union-a"), "union-a")).toBe(true);
    expect(canAccessUnion(user("union_user", "union-a"), "union-b")).toBe(false);
  });
});

describe("assertPermission", () => {
  it("throws FORBIDDEN when the role lacks the permission", () => {
    expect(() =>
      assertPermission(user("union_user", "union-a"), Permission.ManageUsers),
    ).toThrowError(AuthError);
    expect(() =>
      assertPermission(user("admin", null), Permission.ManageUsers),
    ).not.toThrow();
  });
});
