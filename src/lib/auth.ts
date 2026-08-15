import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

/**
 * Single-admin authentication.
 *
 * There is no users table: the one account lives in environment variables.
 * The password is stored as a scrypt hash — never in plain text — and the
 * browser only ever holds a signed, HttpOnly session cookie.
 *
 * The hash is "<salt-hex>:<key-hex>". Hex on purpose: environment loaders
 * expand "$" inside values, which silently corrupts formats like bcrypt's
 * "$2b$10$..." and leaves you with a login that can never succeed.
 *
 * Generate a hash with:  npm run admin:hash
 */

const COOKIE = "yolu_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours
const KEY_LENGTH = 64;

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set to a random string of at least 32 characters. " +
        "Generate one with: openssl rand -hex 32",
    );
  }
  return new TextEncoder().encode(value);
}

/** Hash a password into the "<salt-hex>:<key-hex>" form used in env. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const stored = process.env.ADMIN_PASSWORD_HASH;

  if (!expectedUser || !stored) {
    throw new Error(
      "ADMIN_USERNAME and ADMIN_PASSWORD_HASH must be set. See README, 'Admin panel setup'.",
    );
  }

  const [saltHex, keyHex] = stored.split(":");
  if (!saltHex || !keyHex) {
    throw new Error(
      "ADMIN_PASSWORD_HASH is malformed — it should look like '<hex>:<hex>'. " +
        "Regenerate it with: npm run admin:hash",
    );
  }

  const expectedKey = Buffer.from(keyHex, "hex");
  // Always run the KDF, even when the username is wrong, so response time
  // doesn't reveal whether the username exists.
  const actualKey = await scryptAsync(password, Buffer.from(saltHex, "hex"), expectedKey.length);

  const passwordOk =
    expectedKey.length === actualKey.length && timingSafeEqual(expectedKey, actualKey);

  return username === expectedUser && passwordOk;
}

export async function createSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secret());

  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE);
}

/** True when the request carries a valid, unexpired session cookie. */
export async function isAuthenticated() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return false;

  try {
    await jwtVerify(token, secret());
    return true;
  } catch {
    return false;
  }
}

export const SESSION_COOKIE = COOKIE;
