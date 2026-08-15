import Link from "next/link";
import { getAllApartments, getAllPosts } from "@/db/queries";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const [apartments, posts] = await Promise.all([getAllApartments(), getAllPosts()]);

  const live = apartments.filter((a) => a.published);
  const featured = apartments.filter((a) => a.featured && a.published);
  const noPhotos = apartments.filter((a) => a.images.length === 0);
  const published = posts.filter((p) => p.status === "published");
  const planned = posts.filter((p) => p.status === "planned");

  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-ink/55">
        Everything here updates the live site as soon as you save.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={live.length} label="Apartments live" href="/admin/apartments" />
        <Stat value={featured.length} label="On the home page" href="/admin/apartments" />
        <Stat value={published.length} label="Posts published" href="/admin/blog" />
        <Stat value={planned.length} label="Posts to write" href="/admin/blog" />
      </div>

      {noPhotos.length > 0 && (
        <div className="mt-6 rounded-card border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-sm font-bold text-amber-900">
            {noPhotos.length} {noPhotos.length === 1 ? "apartment has" : "apartments have"} no
            photos
          </h2>
          <p className="mt-1 text-sm text-amber-900/70">
            They show a placeholder on the site. Listings with photos get booked far more often.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {noPhotos.slice(0, 8).map((a) => (
              <li key={a.id}>
                <Link
                  href={`/admin/apartments/${a.id}`}
                  className="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:border-amber-500"
                >
                  {a.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Action
          href="/admin/apartments/new"
          title="Add an apartment"
          body="Details, photos and price. It appears on the site the moment you save."
        />
        <Action
          href="/admin/blog/new"
          title="Write a post"
          body="Start from scratch, or open one of the planned briefs and write against it."
        />
      </div>
    </>
  );
}

function Stat({ value, label, href }: { value: number; label: string; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-card border border-line/15 bg-white p-5 transition hover:border-line/40"
    >
      <span className="block text-3xl font-extrabold tabular-nums">{value}</span>
      <span className="mt-1 block text-sm text-ink/55">{label}</span>
    </Link>
  );
}

function Action({ href, title, body }: { href: string; title: string; body: string }) {
  return (
    <Link
      href={href}
      className="group rounded-card border border-line/15 bg-white p-5 transition hover:border-ink"
    >
      <h2 className="flex items-center gap-2 font-bold">
        {title}
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 transition group-hover:translate-x-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </h2>
      <p className="mt-1.5 text-sm text-ink/55">{body}</p>
    </Link>
  );
}
