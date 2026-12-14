import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import PageHeader from "@/components/PageHeader";
import { site } from "@/data/site";
import { CookieSettingsLink } from "@/components/CookieConsent";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

/** Google's own page on what it does with data from sites using Analytics.
 * Linking it is how its terms ask sites to explain the processing. */
const GOOGLE_PARTNER_SITES = "https://policies.google.com/technologies/partner-sites";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/privacy-policy");
}

const lastUpdated = "17 October 2026";

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        title="Privacy policy"
        subtitle={`Last updated ${lastUpdated}`}
      />

      <div className="section pb-16 pt-6 sm:pb-24 sm:pt-10">
      <div className="max-w-4xl space-y-8 rounded-3xl bg-white p-6 text-[15px] leading-relaxed text-muted sm:space-y-10 sm:p-12 sm:text-base">
        <section>
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">1. Who this applies to</h2>
          <p className="mt-3">
            This policy covers {site.name} (&quot;we&quot;, &quot;us&quot;), operating at{" "}
            {site.url}, and describes what information we collect from visitors and guests,
            why we collect it, and how it is handled. It applies to the website itself and to
            conversations started through the WhatsApp and phone links on this site.
          </p>
        </section>

        <section>
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">2. Information we collect</h2>
          <p className="mt-3">When you contact us or book with us, we collect:</p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Contact and booking details</strong> you send us directly: name, phone
              number, check-in/check-out dates, and any preferences you share over WhatsApp,
              phone or email.
            </li>
            <li>
              <strong>Identity verification</strong> at check-in: a CNIC or passport, which we
              are legally required to register through Hotel Eye, the Punjab Police
              guest-registration system, under the Punjab Information of Temporary Residents
              Act 2015.
            </li>
            <li>
              <strong>Site usage data</strong>: pages viewed, general location (city-level),
              device type, how you arrived at the site, and whether you tapped a WhatsApp or
              phone link. This is collected by Google Analytics: a script on each page sends it
              to Google, using a cookie that holds a random ID for your browser so repeat visits
              can be counted. It does not include your name, phone number or anything you type
              to us.
            </li>
            <li>
              <strong>How pages are used</strong>: Microsoft Clarity records how visitors scroll,
              tap and move through our pages, shown to us as heatmaps and anonymous replays, so we
              can see where the site is hard to use. It does not capture anything you type.
            </li>
            <li>
              <strong>Advertising data</strong>: we advertise on Google, and our Google
              Analytics account is linked to our Google Ads account. If you arrive from one of
              our ads, Google records which ad and keyword led to your visit and whether you went
              on to message us, so we can measure which ads are working.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">3. How we use it</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>To respond to booking enquiries and confirm reservations.</li>
            <li>To meet the legal guest-registration requirement at check-in.</li>
            <li>To understand which pages and ads are useful to visitors, so we can improve the site.</li>
            <li>To contact you about an existing or upcoming booking.</li>
            <li>
              To send you an invoice or receipt for a stay, by email, if you give us an email
              address for that purpose.
            </li>
            <li>
              <strong>Only if you have said yes</strong>: to show you our ads on Google or
              Facebook. We do this by giving them your email address in scrambled (hashed) form
              so it can be matched against an account you already have with them. We never do
              this unless you have agreed, booking with us is not agreement on its own, and you
              can tell us to stop at any time by emailing us.
            </li>
          </ul>
          <p className="mt-3">
            We do not sell personal information to third parties, and we do not use your ID
            documents for anything beyond the legally required guest registration. Your CNIC or
            passport is never used for advertising and is never shared with an advertising
            platform.
          </p>
        </section>

        <section>
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">4. Third-party services</h2>
          <p className="mt-3">
            We use the following third-party services, each with its own privacy policy
            governing how it handles data:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Google Analytics</strong>: site usage measurement. See{" "}
              <a href={GOOGLE_PARTNER_SITES} className="font-semibold hover:underline" target="_blank" rel="noopener noreferrer">
                How Google uses information from sites or apps that use our services
              </a>
              .
            </li>
            <li><strong>Google Ads</strong>: ad performance measurement, through the linked Analytics account.</li>
            <li><strong>OpenAI Ads</strong>: measures WhatsApp and phone-button clicks to understand results from ChatGPT ads. Button clicks do not confirm a booking. See the <a href="https://openai.com/policies/privacy-policy/" className="font-semibold hover:underline" target="_blank" rel="noopener noreferrer">OpenAI Privacy Policy</a>.</li>
            <li>
              <strong>Microsoft Clarity</strong>: heatmaps and visit replays. See the{" "}
              <a href="https://privacy.microsoft.com/privacystatement" className="font-semibold hover:underline" target="_blank" rel="noopener noreferrer">
                Microsoft Privacy Statement
              </a>
              .
            </li>
            <li><strong>WhatsApp Business</strong>: booking conversations, governed by WhatsApp/Meta&apos;s own privacy policy.</li>
            <li><strong>Hotel Eye (Punjab Police)</strong>: legally mandated guest registration.</li>
          </ul>
        </section>

        <section id="cookies" className="scroll-mt-24">
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">5. Cookies</h2>
          <p className="mt-3">
            This site uses cookies set by Google Analytics, Microsoft Clarity and OpenAI to measure traffic,
            ad performance and how pages are used. They hold a random identifier for your browser,
            not your name or contact details. We set no other cookies.
          </p>
          <p className="mt-3">
            <strong>Visitors in the European Economic Area, the UK and Switzerland:</strong> these
            cookies stay off unless you allow them in the banner shown on your first visit.
          </p>
          <p className="mt-3">You can change your mind or opt out at any time:</p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <CookieSettingsLink className="font-semibold hover:underline" /> to reopen the banner
              and allow or decline. The link is also at the bottom of every page.
            </li>
            <li>
              Install the{" "}
              <a href="https://tools.google.com/dlpage/gaoptout" className="font-semibold hover:underline" target="_blank" rel="noopener noreferrer">
                Google Analytics opt-out browser add-on
              </a>
              , which stops Google Analytics on every site.
            </li>
            <li>
              Turn off personalised ads from Google in{" "}
              <a href="https://myadcenter.google.com" className="font-semibold hover:underline" target="_blank" rel="noopener noreferrer">
                My Ad Center
              </a>
              .
            </li>
            <li>
              Block or delete cookies in your browser settings. The site works the same without
              them; we just can&apos;t measure your visit.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">6. Data retention</h2>
          <p className="mt-3">
            Booking and guest-registration records are kept as long as required by Hotel Eye
            and applicable law. Contact details from enquiries that don&apos;t turn into a
            booking are kept only as long as needed to respond to you.
          </p>
        </section>

        <section>
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">7. Your choices</h2>
          <p className="mt-3">
            You can ask us what information we hold about you, or ask us to delete enquiry
            data that isn&apos;t tied to a legal record-keeping requirement, by emailing{" "}
            <a href={`mailto:${site.email}`} className="font-semibold hover:underline">{site.email}</a>.
          </p>
        </section>

        <section>
          <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-2xl">8. Contact</h2>
          <p className="mt-3">
            Questions about this policy: <a href={`mailto:${site.email}`} className="font-semibold hover:underline">{site.email}</a> or {site.whatsappDisplay}.
          </p>
        </section>
      </div>
      </div>
      <BreadcrumbJsonLd name="Privacy Policy" path="/privacy-policy" />
    </>
  );
}
