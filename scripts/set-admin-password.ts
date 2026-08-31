/**
 * Sets the admin password directly in the database.
 *
 *   npm run admin:password            → the default account
 *   npm run admin:password nageen     → creates or updates that one
 *
 * This is the only step that ever needs a terminal. Afterwards the password
 * is changed from the admin panel itself — no environment variable, no
 * copy-paste, no redeploy.
 *
 * The password is typed at a prompt rather than passed as an argument, so it
 * never lands in shell history.
 */
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { setAdminPassword } from "@/db/queries";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/password";

async function main() {
  // `npm run admin:password someone` creates or updates that account.
  // Without a name it falls back to ADMIN_USERNAME, then to "admin".
  const username =
    process.argv[2]?.trim() || process.env.ADMIN_USERNAME?.trim() || "admin";

  // A terminal keeps stdin open between prompts; a pipe does not, so reading
  // it whole is the only way `echo pass | npm run admin:password` can work.
  let password: string;
  let again: string;

  if (stdin.isTTY) {
    const rl = createInterface({ input: stdin, output: stdout });
    password = await rl.question(
      `New password for "${username}" (min ${MIN_PASSWORD_LENGTH} characters): `,
    );
    again = await rl.question("Type it again to confirm: ");
    rl.close();
  } else {
    const chunks: Buffer[] = [];
    for await (const chunk of stdin) chunks.push(chunk as Buffer);
    const lines = Buffer.concat(chunks).toString("utf8").split("\n");
    password = lines[0] ?? "";
    // A single piped line is taken as already confirmed.
    again = lines[1]?.length ? lines[1] : password;
  }

  if (password !== again) {
    console.error("\nThose did not match. Nothing was changed.");
    process.exit(1);
  }

  if (password.trim().length < MIN_PASSWORD_LENGTH) {
    console.error(
      `\nToo short — use at least ${MIN_PASSWORD_LENGTH} characters. Nothing was changed.`,
    );
    process.exit(1);
  }

  await setAdminPassword(username, await hashPassword(password));
  console.log(`\nDone. Sign in at /admin as "${username}" with the new password.`);
  console.log("You can change it again from the admin panel — no terminal needed.\n");
  process.exit(0);
}

main().catch((error) => {
  console.error("\nCould not save the password:", error instanceof Error ? error.message : error);
  console.error("Check that DATABASE_URL is set and the migration has been run.\n");
  process.exit(1);
});
