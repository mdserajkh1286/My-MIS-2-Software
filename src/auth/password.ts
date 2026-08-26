import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { AuthError } from "./errors.ts";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const PREFIX = "scrypt";

export async function hashPassword(plainPassword: string): Promise<string> {
  if (plainPassword.length === 0) {
    throw new AuthError("VALIDATION", "Password is required");
  }

  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(plainPassword, salt, KEY_LENGTH)) as Buffer;
  return `${PREFIX}:${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  plainPassword: string,
  passwordHash: string,
): Promise<boolean> {
  const parts = passwordHash.split(":");
  if (parts.length !== 3 || parts[0] !== PREFIX) {
    return false;
  }

  const derived = (await scryptAsync(
    plainPassword,
    parts[1],
    KEY_LENGTH,
  )) as Buffer;
  const expected = Buffer.from(parts[2], "hex");
  if (derived.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(derived, expected);
}
