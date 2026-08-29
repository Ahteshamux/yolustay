import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getAdminUser } from "@/db/queries";
import { hashPassword, verifyPassword } from "./password";

/**
 * Single-admin authentication.
 *
 * The account lives in the admin_users table, so the password can be changed
 * from the admin panel without a redeploy. Only a scrypt hash is stored —
 * never the password — and the browser only ever holds a signed, HttpOnly
 * session cookie.
 *
 * SESSION_SECRET stays in the environment. It signs those cookies, so keeping
 * it out of the database means a leaked database still can't forge a login.
 *
 * Set the first password with:  npm run admin:password
 */

export { hashPassword };

const COOKIE = "yolu_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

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

/**
 * Checks a login against the admin_users table, falling back to the old
 * environment variables when no account has been stored yet.
 *
 * The fallback is what makes the move painless: a site still configured the
 * old way keeps working, and the first password set through the admin panel
 * (or `npm run admin:password`) takes over from then on.
 */
export async function verifyCredentials(username: string, password: string) {
  const stored = await getAdminUser(username).catch(() => undefined);

  if (stored) {
    return verifyPassword(password, stored.passwordHash);
  }

  const expectedUser = process.env.ADMIN_USERNAME;
  const envHash = process.env.ADMIN_PASSWORD_HASH;

  if (!expectedUser || !envHash) {
    throw new Error(
      "No admin account exists yet. Create one with:  npm run admin:password",
    );
  }

  // Always run the KDF, even when the username is wrong, so response time
  // doesn't reveal whether the username exists.
  const passwordOk = await verifyPassword(password, envHash);
  return username === expectedUser && passwordOk;
}

export async function createSession(username: string) {
  const token = await new SignJWT({ role: "admin", username })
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
  return (await readSession()) !== null;
}

/**
 * Who is signed in, or null.
 *
 * The username is carried in the token because there is more than one admin
 * account, and "change my password" has to mean the account that is actually
 * signed in. Sessions issued before this existed have no username; they read
 * as null and the caller falls back, rather than being logged out.
 */
export async function getSessionUsername() {
  const payload = await readSession();
  const username = payload?.username;
  return typeof username === "string" && username ? username : null;
}

async function readSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret());
    return payload;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = COOKIE;
