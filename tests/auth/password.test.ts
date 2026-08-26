import { describe, expect, it } from "vitest";
import { AuthError, hashPassword, verifyPassword } from "../../src/auth/index.ts";

describe("hashPassword", () => {
  it("returns a salted scrypt hash that is not the plain password", async () => {
    const hash = await hashPassword("secret-password");
    expect(hash).not.toBe("secret-password");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(hash.split(":")).toHaveLength(3);
  });

  it("rejects an empty password", async () => {
    await expect(hashPassword("")).rejects.toMatchObject({
      name: "AuthError",
      code: "VALIDATION",
    } satisfies Partial<AuthError>);
  });
});

describe("verifyPassword", () => {
  it("accepts the original password and rejects any other value", async () => {
    const hash = await hashPassword("secret-password");
    expect(await verifyPassword("secret-password", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
    expect(await verifyPassword("secret-password", "not-a-hash")).toBe(false);
  });
});
