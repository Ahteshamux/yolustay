import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

/**
 * Password hashing, kept apart from the session code so that scripts can
 * import it without pulling in next/headers.
 *
 * The stored form is "<salt-hex>:<key-hex>" — hex on purpose, because
 * environment loaders expand "$" inside values and would silently corrupt
 * formats like bcrypt's "$2b$10$...".
 */

const KEY_LENGTH = 64;

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

export const MIN_PASSWORD_LENGTH = 12;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

/** Constant-time check of a password against a stored hash. */
export async function verifyPassword(password: string, stored: string) {
  const [saltHex, keyHex] = (stored ?? "").split(":");
  if (!saltHex || !keyHex) return false;

  const expectedKey = Buffer.from(keyHex, "hex");
  if (expectedKey.length === 0) return false;

  const actualKey = await scryptAsync(
    password,
    Buffer.from(saltHex, "hex"),
    expectedKey.length,
  );

  return expectedKey.length === actualKey.length && timingSafeEqual(expectedKey, actualKey);
}
