import PasswordForm from "@/components/admin/PasswordForm";

export const metadata = { title: "Account" };
export const dynamic = "force-dynamic";

export default function AccountPage() {
  const username = (process.env.ADMIN_USERNAME || "admin").trim();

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
