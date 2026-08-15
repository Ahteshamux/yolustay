import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/data/site";

/**
 * Global 404. It renders inside the root layout, which has no chrome, so it
 * brings its own header and footer.
 */
export default function NotFound() {
  return (
    <>
      <Header />
      <div className="section flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
        404
      </p>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
        This page checked out
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/60">
        The page you’re after doesn’t exist any more. Browse our apartments
        instead, or just message us and we’ll point you to the right one.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/apartments" className="btn-ink">
          Browse apartments
        </Link>
          <WhatsAppButton message={`Hi ${site.name}! I'm looking for an apartment in Lahore.`} variant="outline">
            Message us
          </WhatsAppButton>
        </div>
      </div>
      <Footer />
    </>
  );
}
