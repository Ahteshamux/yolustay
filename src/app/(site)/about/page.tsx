import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import PageHeader from "@/components/PageHeader";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getCachedBuildingsWithInventory } from "@/db/cached";
import { site } from "@/data/site";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { ID_SUMMARY } from "@/data/policies";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/about");
}

export const revalidate = 60;

export default async function AboutPage() {
  // Only buildings with something to book: Opus empty, still listed here,
  // contradicted every other page the moment its last unit came off.
  const buildings = await getCachedBuildingsWithInventory();

  return (
    <>
      <PageHeader
        title="Who runs Yolu Stay"
        subtitle="An independent apartment management and booking service in Lahore, not a developer, not a real estate portal, and not affiliated with either."
      />

      <div className="section max-w-3xl space-y-8 py-12 text-sm leading-relaxed text-ink/75 sm:text-base">
        <section>
          <h2 className="text-xl font-semibold text-ink">What we do</h2>
          <p className="mt-3">
            {site.name} manages furnished apartments across Lahore (DHA, Gulberg and Johar
            Town) and rents them out for short stays, booked by the night. We handle
            everything from cleaning and maintenance to check-in and guest support. Booking
            happens directly over WhatsApp: no platform fee, and no deposit on standard
            stays.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">Independence from the buildings we operate in</h2>
          <p className="mt-3">
            Our apartments sit inside privately developed residential towers, and some of
            those towers carry the name of their original developer, including Zameen Opal
            and Zameen Aurum. {site.name} is <strong>not Zameen.com</strong>, is not owned by
            or affiliated with Zameen.com or any building&apos;s developer, and does not act
            on their behalf in any capacity. We are an independent operator who manages and
            rents individual units inside these buildings, in the same way an independent
            property manager operates inside any residential tower. Any building name used on
            this site identifies a physical address only, not a business relationship.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {buildings.map((b) => (
              <li key={b.slug} className="rounded-xl bg-paper-2 px-4 py-2.5 text-sm">
                {b.name}, {b.area}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">How check-in works</h2>
          <p className="mt-3">
            Every guest checks in with a CNIC or passport, nothing else required. {ID_SUMMARY} This is registered through Hotel Eye, the Punjab Police
            guest-registration system, as required under the Punjab Information of Temporary
            Residents Act 2015. It is a legal requirement we comply with for every booking, not
            a house rule we impose.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-ink">Business details</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Operating name</dt>
              <dd className="mt-1">{site.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Service area</dt>
              <dd className="mt-1">{site.serviceArea}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Email</dt>
              <dd className="mt-1">
                <a href={`mailto:${site.email}`} className="hover:underline">{site.email}</a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Phone / WhatsApp</dt>
              <dd className="mt-1">{site.whatsappDisplay}</dd>
            </div>
          </dl>
        </section>

        <WhatsAppButton
          message={`Hi ${site.name}! I had a question after reading your About page.`}
        >
          Ask us anything
        </WhatsAppButton>
      </div>

      <StickyWhatsApp
        message={`Hi ${site.name}! I had a question after reading your About page.`}
        cta="Message us"
      />
      <BreadcrumbJsonLd name="About" path="/about" />
    </>
  );
}
