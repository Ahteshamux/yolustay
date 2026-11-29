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
 * Login throttling.
 *
 * Nothing stood between this form and an unlimited password-guessing script
 * before this — scrypt makes each guess slow, but slow is not the same as
 * blocked. Kept in memory rather than the database: this runs as a single
 * long-lived `next start` process (see .env.example's PG_MAX comment), so
 * the state survives exactly as long as it needs to, and a login throttle
 * has no business surviving a restart anyway.
 *
 * Keyed by username, not IP — there is exactly one legitimate account, so
 * the username is the thing worth protecting, and trusting an IP header
 * behind an unknown reverse proxy is its own source of bugs.
 */
const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_BASE_MS = 30_000;
const LOCKOUT_MAX_MS = 15 * 60_000;

// The real account never needs more than one entry. This bound exists for
// the other case: nothing stops a submitted username from being arbitrary
// text, so a script cycling through fake usernames could otherwise grow
// this map forever. STALE_MS clears entries idle past their own lockout;
// MAX_ENTRIES is the hard backstop if a burst arrives faster than that
// sweep keeps up.
const STALE_MS = 60 * 60_000;
const MAX_ENTRIES = 1_000;

const attempts = new Map<string, { fails: number; lockedUntil: number; lastSeen: number }>();

function sweepStale() {
  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (now - entry.lastSeen > STALE_MS) attempts.delete(key);
  }
  // Still over the cap after sweeping stale entries — evict the oldest
  // until back under it, oldest-first since Map iteration is insertion
  // order and re-setting a key on every touch already keeps it recent.
  while (attempts.size > MAX_ENTRIES) {
    const oldest = attempts.keys().next().value;
    if (oldest === undefined) break;
    attempts.delete(oldest);
  }
}

function lockoutRemainingMs(username: string) {
  const entry = attempts.get(username.toLowerCase());
  if (!entry) return 0;
  return Math.max(0, entry.lockedUntil - Date.now());
}

function recordFailure(username: string) {
  sweepStale();

  const key = username.toLowerCase();
  const entry = attempts.get(key) ?? { fails: 0, lockedUntil: 0, lastSeen: 0 };
  entry.fails += 1;
  entry.lastSeen = Date.now();
  if (entry.fails >= LOCKOUT_THRESHOLD) {
    const extra = entry.fails - LOCKOUT_THRESHOLD;
    const delay = Math.min(LOCKOUT_BASE_MS * 2 ** extra, LOCKOUT_MAX_MS);
    entry.lockedUntil = Date.now() + delay;
  }
  // Re-set even for an existing key: Map preserves original insertion
  // order otherwise, and the eviction above needs "oldest" to mean
  // "least recently touched", not "first ever seen".
  attempts.delete(key);
  attempts.set(key, entry);
}

function clearFailures(username: string) {
  attempts.delete(username.toLowerCase());
}

/**
 * Checks a login against the admin_users table, falling back to the old
 * environment variables when no account has been stored yet.
 *
 * The fallback is what makes the move painless: a site still configured the
 * old way keeps working, and the first password set through the admin panel
 * (or `npm run admin:password`) takes over from then on.
 *
 * Returns "locked" rather than throwing — the login page needs to tell a
 * genuine admin locked out by their own typo something more useful than
 * "wrong password" while still refusing the attempt.
 */
export async function verifyCredentials(
  username: string,
  password: string,
): Promise<boolean | "locked"> {
  const remaining = lockoutRemainingMs(username);
  if (remaining > 0) return "locked";

  const ok = await verifyCredentialsUnthrottled(username, password);
  if (ok) {
    clearFailures(username);
  } else {
    recordFailure(username);
  }
  return ok;
}

async function verifyCredentialsUnthrottled(username: string, password: string) {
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

  let payload;
  try {
    ({ payload } = await jwtVerify(token, secret()));
  } catch {
    return null;
  }

  // A signed cookie stays valid for 12 hours, so deleting an admin account
  // alone would not sign that person out. Check the account still exists on
  // every request. The env fallback account (ADMIN_USERNAME) has no row, and
  // older sessions carry no username, so both are let through as before. A
  // database error also lets the session through rather than locking every
  // admin out during an outage.
  const username = payload.username;
  if (typeof username === "string" && username && username !== process.env.ADMIN_USERNAME) {
    const stillExists = await getAdminUser(username).catch(() => "unknown" as const);
    if (!stillExists) return null;
  }
  return payload;
}

export const SESSION_COOKIE = COOKIE;
