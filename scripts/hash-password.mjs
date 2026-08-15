/**
 * Turns a password into the value you put in ADMIN_PASSWORD_HASH.
 *
 *   npm run admin:hash
 *
 * The password is typed at a prompt rather than passed as an argument, so it
 * never lands in your shell history. Output is hex only — no "$" — because
 * environment loaders expand "$" inside values and would corrupt the hash.
 */
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const scryptAsync = promisify(scrypt);

const rl = createInterface({ input: stdin, output: stdout });
const password = await rl.question("New admin password (min 12 characters): ");
rl.close();

if (!password || password.length < 12) {
  console.error("\nToo short — use at least 12 characters. Nothing was generated.");
  process.exit(1);
}

const salt = randomBytes(16);
const key = await scryptAsync(password, salt, 64);
const hash = `${salt.toString("hex")}:${key.toString("hex")}`;

console.log("\nAdd these to .env.local, and to your hosting provider's environment:\n");
console.log(`ADMIN_USERNAME=admin`);
console.log(`ADMIN_PASSWORD_HASH=${hash}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("hex")}`);
console.log("\nThe hash is not the password — it cannot be reversed back into one.");
console.log("If you forget the password, run this again to set a new one.\n");
