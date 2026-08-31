import PasswordForm from "@/components/admin/PasswordForm";
import { getSessionUsername } from "@/lib/auth";

export const metadata = { title: "Account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  // Whoever holds this session, not whatever ADMIN_USERNAME happens to say.
  // With more than one account those are different people, and the page would
  // otherwise tell the second user they are the first.
  const username = (await getSessionUsername()) ?? "admin";

  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">Account</h1>
      <p className="mt-1 text-sm text-ink/55">
        You sign in as <strong className="font-semibold text-ink">{username}</strong>.
      </p>

      <div className="mt-6 max-w-lg">
        <PasswordForm />
      </div>
    </>
  );
}
