import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSession, isAuthenticated, verifyCredentials } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;

  if (await isAuthenticated()) redirect(next || "/admin");

  async function signIn(formData: FormData) {
    "use server";

    const username = String(formData.get("username") ?? "");
    const password = String(formData.get("password") ?? "");
    const target = String(formData.get("next") ?? "") || "/admin";

    const ok = await verifyCredentials(username, password);
    if (!ok) {
      redirect(`/admin/login?error=1${target ? `&next=${encodeURIComponent(target)}` : ""}`);
    }

    await createSession();
    redirect(target);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-2 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink">
            <span className="h-3 w-3 rounded-sm bg-brand" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">Yolu admin</span>
        </div>

        <form
          action={signIn}
          className="rounded-card border border-line/20 bg-white p-6 shadow-[0_8px_40px_-24px_rgba(0,0,0,0.3)]"
        >
          <h1 className="text-lg font-bold">Sign in</h1>
          <p className="mt-1 text-sm text-ink/60">
            Manage apartments and blog posts.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              That username or password is not right.
            </p>
          )}

          <input type="hidden" name="next" value={next ?? ""} />

          <label className="mt-5 block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Username
            </span>
            <input
              name="username"
              autoComplete="username"
              required
              autoFocus
              className="h-11 w-full rounded-xl border border-line/25 px-3 text-sm focus:border-ink focus:outline-none"
            />
          </label>

          <label className="mt-4 block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Password
            </span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="h-11 w-full rounded-xl border border-line/25 px-3 text-sm focus:border-ink focus:outline-none"
            />
          </label>

          <button type="submit" className="btn-brand mt-6 w-full !py-3.5">
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
