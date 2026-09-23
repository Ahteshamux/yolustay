import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import PageHeader from "@/components/PageHeader";
import { site } from "@/data/site";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/privacy-policy");
}

const lastUpdated = "23 September 2026";

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        title="Privacy policy"
        subtitle={`Last updated ${lastUpdated}`}
      />

      <div className="section max-w-3xl space-y-8 py-12 text-sm leading-relaxed text-ink/75 sm:text-base">
        <section>
          <h2 className="text-xl font-extrabold text-ink">1. Who this applies to</h2>
          <p className="mt-3">
            This policy covers {site.name} (&quot;we&quot;, &quot;us&quot;), operating at{" "}
            {site.url}, and describes what information we collect from visitors and guests,
            why we collect it, and how it is handled. It applies to the website itself and to
            conversations started through the WhatsApp and phone links on this site.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-ink">2. Information we collect</h2>
          <p className="mt-3">When you contact us or book with us, we collect:</p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Contact and booking details</strong> you send us directly — name, phone
              number, check-in/check-out dates, and any preferences you share over WhatsApp,
              phone or email.
            </li>
            <li>
              <strong>Identity verification</strong> at check-in — a CNIC or passport, which we
              are legally required to register through Hotel Eye, the Punjab Police
              guest-registration system, under the Punjab Information of Temporary Residents
              Act 2015.
            </li>
            <li>
              <strong>Site usage data</strong> — pages viewed, general location (city-level),
              device type and how you arrived at the site, collected automatically through
              Google Analytics.
            </li>
            <li>
              <strong>Advertising data</strong> — if you arrive from a Google ad, Google
              records which ad and keyword led to your visit and whether you went on to
              message us, so we can measure which ads are working.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-ink">3. How we use it</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>To respond to booking enquiries and confirm reservations.</li>
            <li>To meet the legal guest-registration requirement at check-in.</li>
            <li>To understand which pages and ads are useful to visitors, so we can improve the site.</li>
            <li>To contact you about an existing or upcoming booking.</li>
          </ul>
          <p className="mt-3">
            We do not sell personal information to third parties, and we do not use your ID
            documents for anything beyond the legally required guest registration.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-ink">4. Third-party services</h2>
          <p className="mt-3">
            We use the following third-party services, each with its own privacy policy
            governing how it handles data:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li><strong>Google Analytics</strong> — site usage measurement.</li>
            <li><strong>Google Ads</strong> — ad performance measurement.</li>
            <li><strong>WhatsApp Business</strong> — booking conversations, governed by WhatsApp/Meta&apos;s own privacy policy.</li>
            <li><strong>Hotel Eye (Punjab Police)</strong> — legally mandated guest registration.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-ink">5. Cookies</h2>
          <p className="mt-3">
            This site uses cookies set by Google Analytics and Google Ads to measure traffic
            and ad performance. These do not identify you personally. You can disable cookies
            in your browser settings at any time; the site will still work, though we won&apos;t
            be able to measure your visit.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-ink">6. Data retention</h2>
          <p className="mt-3">
            Booking and guest-registration records are kept as long as required by Hotel Eye
            and applicable law. Contact details from enquiries that don&apos;t turn into a
            booking are kept only as long as needed to respond to you.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-ink">7. Your choices</h2>
          <p className="mt-3">
            You can ask us what information we hold about you, or ask us to delete enquiry
            data that isn&apos;t tied to a legal record-keeping requirement, by emailing{" "}
            <a href={`mailto:${site.email}`} className="font-semibold hover:underline">{site.email}</a>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-ink">8. Contact</h2>
          <p className="mt-3">
            Questions about this policy: <a href={`mailto:${site.email}`} className="font-semibold hover:underline">{site.email}</a> or {site.whatsappDisplay}.
          </p>
        </section>
      </div>
    </>
  );
}
