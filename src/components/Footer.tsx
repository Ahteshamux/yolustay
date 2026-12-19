import Link from "next/link";
import { site } from "@/data/site";

import WhatsAppButton from "./WhatsAppButton";
import { CookieSettingsLink } from "./CookieConsent";
import { getCachedBuildingsWithInventory } from "@/db/cached";

export default async function Footer() {
  const buildings = await getCachedBuildingsWithInventory();

  return (
    <footer className="mt-10 bg-ink pb-24 text-white sm:mt-16 md:pb-0">
      <div className="section py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <img src="/Icon logo.svg" alt="" className="h-9 w-9 rounded-lg object-contain" />
              <span className="text-xl font-extrabold tracking-tight">{site.name}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              {site.description}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <WhatsAppButton
                message={`Hi ${site.name}! I'd like to know more about your apartments.`}
                className="w-full justify-center"
              >
                Message us
              </WhatsAppButton>
              <a
                href={`tel:${site.phone}`}
                className="btn-outline w-full flex items-center justify-center gap-2 !bg-white/10 !text-white hover:!bg-white/20 hover:!border-white border-white/20"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call {site.phoneDisplay}
              </a>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <SocialLink href={site.socials.instagram} label="Yolu Stay on Instagram">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
              </SocialLink>
              <SocialLink href={site.socials.facebook} label="Yolu Stay on Facebook">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </SocialLink>
              <SocialLink href={site.google.profile} label="Yolu Stay reviews on Google">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </SocialLink>
            </div>
          </div>

          {/* Real landing pages rather than ?bedrooms= filters: the filters
              canonicalise to /apartments, so a sitewide link to them told
              Google about four URLs it was then told to ignore. */}
          <FooterCol title="Apartments">
            <FooterLink href="/studio-apartments-lahore">Studio apartments</FooterLink>
            <FooterLink href="/1-bedroom-apartments-lahore">One bedroom</FooterLink>
            <FooterLink href="/2-bedroom-apartments-lahore">Two &amp; three bedroom</FooterLink>
            <FooterLink href="/daily-rental-apartments-lahore">Daily rentals</FooterLink>
            <FooterLink href="/apartments-near-lahore-airport">Near the airport</FooterLink>
            <FooterLink href="/family-apartments-lahore">Family stays</FooterLink>
            <FooterLink href="/wedding-group-apartments-lahore">Weddings &amp; groups</FooterLink>
            <FooterLink href="/apartments-for-overseas-pakistanis-lahore">Coming from abroad</FooterLink>
            <FooterLink href="/apartments">All apartments</FooterLink>
          </FooterCol>

          <FooterCol title="Areas & buildings">
            <FooterLink href="/apartments-in-lahore">Lahore</FooterLink>
            <FooterLink href="/apartments-in-dha-lahore">DHA</FooterLink>
            <FooterLink href="/apartments-in-gulberg-lahore">Gulberg</FooterLink>
            <FooterLink href="/apartments-in-johar-town-lahore">Johar Town</FooterLink>
            {buildings.map((b) => (
              <FooterLink key={b.slug} href={`/buildings/${b.slug}`}>
                {b.name}
              </FooterLink>
            ))}
          </FooterCol>

          <FooterCol title="Contact">
            <FooterLink href="/contact">Contact us</FooterLink>
            <li className="text-sm text-white/60">
              <span className="mb-1 block text-white">Service area</span>
              {site.serviceArea}
            </li>
            <li className="text-sm text-white/60">
              <span className="mb-1 block text-white">WhatsApp</span>
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="hover:text-brand-on-dark"
              >
                {site.whatsappDisplay}
              </a>
            </li>
            <li className="text-sm text-white/60">
              <span className="mb-1 block text-white">Call Direct</span>
              <a
                href={`tel:${site.phone}`}
                className="hover:text-brand-on-dark font-semibold"
              >
                {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={site.google.review}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-white/60 transition hover:text-brand-on-dark"
              >
                Review us on Google
              </a>
            </li>
            <li>
              <a
                href={site.trustpilot.review}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-white/60 transition hover:text-brand-on-dark"
              >
                Review us on Trustpilot
              </a>
            </li>
            <FooterLink href="/how-booking-works">How booking works</FooterLink>
            <FooterLink href="/faq">Questions and answers</FooterLink>
            <FooterLink href="/blog">Lahore guides</FooterLink>
          </FooterCol>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-white/70">About</Link>
            <Link href="/privacy-policy" className="hover:text-white/70">Privacy policy</Link>
            <CookieSettingsLink className="hover:text-white/70" />
            <span>{site.city}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-widest text-brand-on-dark">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white/60 transition hover:border-brand-on-dark hover:text-brand-on-dark"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
        {children}
      </svg>
    </a>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-white/60 transition hover:text-brand-on-dark">
        {children}
      </Link>
    </li>
  );
}
