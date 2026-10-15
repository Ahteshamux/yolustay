import Link from "next/link";
import { site } from "@/data/site";

import WhatsAppButton from "./WhatsAppButton";
import { getCachedBuildingsWithInventory } from "@/db/cached";

export default async function Footer() {
  const buildings = await getCachedBuildingsWithInventory();

  return (
    <footer className="mt-24 bg-ink text-white">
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
                className="btn-outline w-full flex items-center justify-center gap-2 !bg-transparent !text-white hover:!bg-white/10 hover:!border-white border-white/20"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call +92 302 3142826
              </a>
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
            <FooterLink href="/monthly-rental-apartments-lahore">Monthly rentals</FooterLink>
            <FooterLink href="/apartments">All apartments</FooterLink>
          </FooterCol>

          <FooterCol title="Areas & buildings">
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
            <li className="text-sm text-white/60">
              <span className="mb-1 block text-white">Office</span>
              {site.address}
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
                +92 302 3142826
              </a>
            </li>
            <FooterLink href="/rent-a-car">Rent a car</FooterLink>
            <FooterLink href="/security">Private security</FooterLink>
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

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-white/60 transition hover:text-brand-on-dark">
        {children}
      </Link>
    </li>
  );
}
