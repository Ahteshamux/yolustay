import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { destroySession, isAuthenticated } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Yolu admin" },
  // The admin must never appear in search results.
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Wraps every signed-in admin page. The login page sits outside this group,
 * so it renders without the chrome and without the auth check.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The real security boundary. Middleware only handles the redirect; this
  // runs on the server before any admin content is rendered.
  if (!(await isAuthenticated())) redirect("/admin/login");

  async function signOut() {
    "use server";
    await destroySession();
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-paper-2">
      <header className="border-b border-line/15 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2">
            <img src="/Icon logo.svg" alt="" className="h-8 w-8 rounded-lg object-contain" />
            <span className="font-extrabold tracking-tight">Yolu admin</span>
          </Link>

          <nav className="ml-2 hidden items-center gap-1 sm:flex">
            <AdminLink href="/admin/buildings">Buildings</AdminLink>
            <AdminLink href="/admin/apartments">Apartments</AdminLink>
            <AdminLink href="/admin/cars">Cars</AdminLink>
            <AdminLink href="/admin/security">Security</AdminLink>
            <AdminLink href="/admin/blog">Blog</AdminLink>
            <AdminLink href="/admin/pages">Pages</AdminLink>
            <AdminLink href="/admin/account">Account</AdminLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="hidden rounded-full px-3 py-2 text-sm font-medium text-ink/70 hover:bg-paper-2 hover:text-ink sm:inline-flex"
            >
              View site ↗
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-full border border-line/25 px-4 py-2 text-sm font-semibold transition hover:border-ink"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>

        {/*
          Scrolls sideways rather than listing a subset. It used to show three
          of the seven sections, which left the rest with no way in at all on a
          phone. Same rail the public listing filters use.
        */}
        <nav
          className="flex gap-1 overflow-x-auto border-t border-line/15 px-4 py-2
                     [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden"
        >
          <AdminLink href="/admin/buildings">Buildings</AdminLink>
          <AdminLink href="/admin/apartments">Apartments</AdminLink>
          <AdminLink href="/admin/cars">Cars</AdminLink>
          <AdminLink href="/admin/security">Security</AdminLink>
          <AdminLink href="/admin/blog">Blog</AdminLink>
          <AdminLink href="/admin/pages">Pages</AdminLink>
          <AdminLink href="/admin/account">Account</AdminLink>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

function AdminLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-ink/70
                 transition hover:bg-paper-2 hover:text-ink"
    >
      {children}
    </Link>
  );
}
