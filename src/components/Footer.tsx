import Link from "next/link";
import { site } from "@/data/site";
import { buildings } from "@/data/buildings";
import WhatsAppButton from "./WhatsAppButton";

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="section py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand">
                <span className="h-3 w-3 rounded-sm bg-ink" />
              </span>
              <span className="text-xl font-extrabold tracking-tight">{site.name}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              {site.description}
            </p>
            <WhatsAppButton
              message={`Hi ${site.name}! I'd like to know more about your apartments.`}
              className="mt-5"
            >
              Message us
            </WhatsAppButton>
          </div>

          <FooterCol title="Apartments">
            <FooterLink href="/apartments?bedrooms=0">Studio apartments</FooterLink>
            <FooterLink href="/apartments?bedrooms=1">One bedroom</FooterLink>
            <FooterLink href="/apartments?bedrooms=2">Two bedroom</FooterLink>
            <FooterLink href="/apartments?bedrooms=3">Three bedroom</FooterLink>
            <FooterLink href="/apartments">All apartments</FooterLink>
          </FooterCol>

          <FooterCol title="Buildings">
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
                rel="noopener noreferrer"
                className="hover:text-brand"
              >
                {site.whatsappDisplay}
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
          <p>{site.city}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-widest text-brand">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-white/60 transition hover:text-brand">
        {children}
      </Link>
    </li>
  );
}
