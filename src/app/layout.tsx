import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Luxury Serviced Apartments in Lahore`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  icons: {
    icon: "/Icon logo.svg",
  },
  keywords: [
    "apartments in Lahore",
    "serviced apartments DHA Lahore",
    "Penta Square apartments",
    "Gold Crest apartments",
    "short stay Lahore",
    "rent a car Lahore",
  ],
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: site.url,
    siteName: site.name,
    title: `${site.name} — Luxury Serviced Apartments in Lahore`,
    description: site.description,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: `${site.name} — Luxury Serviced Apartments in Lahore`,
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  width: "device-width",
  initialScale: 1,
};

/**
 * Only the document shell. The public site's header and footer live in
 * (site)/layout.tsx so that /admin can have its own chrome.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${sans.variable} antialiased`}>{children}</body>
    </html>
  );
}
