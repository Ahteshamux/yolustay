import type { NextConfig } from "next";
import { site } from "./src/data/site";

/**
 * Photos uploaded through the admin live on Supabase Storage, so next/image
 * has to be told that host is allowed.
 *
 * This used to be derived from SUPABASE_URL alone, which reads the variable
 * while the site is being built. A host that supplies environment variables
 * only at run time therefore built an empty allow-list, and every uploaded
 * photo came back as a broken image with nothing in the logs to explain it.
 *
 * Any Supabase project's public storage path is allowed as a floor, so the
 * images work whether or not the variable reached the build.
 */
const STORAGE_PATH = "/storage/v1/object/public/**";

const storageHost = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).hostname
  : undefined;

const remotePatterns = [
  { protocol: "https" as const, hostname: "*.supabase.co", pathname: STORAGE_PATH },
  ...(storageHost && !storageHost.endsWith(".supabase.co")
    ? [{ protocol: "https" as const, hostname: storageHost, pathname: STORAGE_PATH }]
    : []),
];

/**
 * The one hostname the site answers on. Canonical tags, Open Graph URLs and
 * the sitemap all name it already; without the redirect below, "www" serves a
 * second, equally complete copy of every page, and search engines split the
 * site's authority between the two addresses.
 */
const canonicalHost = new URL(site.url).hostname;

/**
 * Content-Security-Policy.
 *
 * Defence in depth, not the primary XSS control — blog bodies are sanitised
 * and JSON-LD is escaped at the source, which is what actually keeps injected
 * markup off the page. What a CSP adds on top: an injected `<script src=…>`
 * can only load from the origins named here, `<object>`/`<embed>` are gone,
 * a planted `<base>` can't redirect relative URLs, and no other site can
 * frame this one.
 *
 * `script-src` keeps `'unsafe-inline'` on purpose. The GA/Ads bootstrap in
 * components/Analytics.tsx is an inline next/script, and Next emits its own
 * inline hydration scripts; the nonce that would replace `'unsafe-inline'`
 * forces every page to render dynamically, which throws away the static
 * generation this site is built on. So this policy does not block an injected
 * *inline* script — the sanitiser is what does that — but it does contain
 * every other script-loading and exfiltration path.
 *
 * The allow-lists are the Google analytics/ads endpoints gtag talks to and
 * the Supabase host that serves uploaded photos. `img-src https:` is
 * deliberately broad: images are low risk and listings reference several
 * Google pixel hosts, so enumerating them buys little.
 */
// next dev compiles with eval for hot-reload, which 'unsafe-eval' permits.
// Production never needs it, so it is added only outside production.
const scriptEval = process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${scriptEval} https://www.googletagmanager.com https://www.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://www.gstatic.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://*.supabase.co",
  "frame-src 'self' https://www.googletagmanager.com https://*.doubleclick.net",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  /*
   * Next advertises itself in an "x-powered-by" header on every response.
   * It tells an attacker which framework to look up known issues for and
   * tells a visitor nothing, so it is turned off.
   */
  poweredByHeader: false,

  /*
   * Testing on a phone means loading the dev server by its address on the
   * network rather than as localhost, and Next blocks its own dev assets
   * across origins by default. The page still renders, so it looks fine —
   * but every script is refused, so nothing on it responds to a tap.
   *
   * Private ranges only, and only ever consulted in development.
   */
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*", "172.16.*.*", "127.0.0.1"],

  experimental: {
    // Lets `next build` stop and hand the upgrade to an agent when the
    // installed version picks up a published security advisory, which is how
    // 16.4.2 was found to be affected and became 16.4.6. "security" is the
    // narrowest setting: advisories only, never feature or major upgrades.
    agentUpgrade: "security",

    // Next sizes its page-generation worker pool from os.cpus(), which on
    // Hostinger's shared build box is the whole host, not this site's share.
    // Every worker loads the server bundle and holds a database connection,
    // so the pool has to be a fixed budget, not whatever the host reports.
    // The build is network-bound on the database; two is as fast as eight.
    // BUILD_SINGLE_WORKER is for local runs against a one-connection test DB.
    cpus: process.env.BUILD_SINGLE_WORKER ? 1 : 2,
  },
  // The database is in Sydney and the build is not, so a page render is a
  // handful of cross-region round trips. Sixty seconds is Next's default and
  // was tight enough that pages failed and retried on a slow link, which reads
  // as a broken build when it is only a slow one.
  staticPageGenerationTimeout: 180,

  images: { remotePatterns },

  async redirects() {
    return [
      /*
       * Three apartments were filed under a building called "Goldberg" that
       * does not exist — a mis-hearing of Gulberg, the area Zameen Aurum
       * stands in. The units moved to Aurum and their addresses changed with
       * them, so the old ones are kept alive for anything already sharing
       * them over WhatsApp.
       */
      ...["quiet-studio", "family-2-bed", "garden-1-bed"].map((unit) => ({
        source: `/apartments/goldberg-${unit}`,
        destination: `/apartments/aurum-${unit}`,
        permanent: true,
      })),
      /*
       * Two apartments were corrected in the admin panel from Penta Square to
       * Gold Crest — the name and buildingSlug both changed — but the slug
       * stayed on the old address, so the URL still named the wrong tower.
       */
      {
        source: "/apartments/penta-studio-suite",
        destination: "/apartments/gold-crest-studio-suite",
        permanent: true,
      },
      {
        source: "/apartments/penta-duplex-2-bed",
        destination: "/apartments/gold-crest-duplex-2-bed",
        permanent: true,
      },
      /*
       * The business is short stays, booked by the night, so the monthly
       * rental page and its guide came off the site. Anyone still following
       * an old link lands on the closest page that remains.
       */
      {
        source: "/monthly-rental-apartments-lahore",
        destination: "/daily-rental-apartments-lahore",
        permanent: true,
      },
      {
        source: "/blog/furnished-apartment-lahore-one-month",
        destination: "/blog/serviced-apartment-vs-hotel-lahore-cost",
        permanent: true,
      },
      {
        // 308 keeps the path, so /blog on www lands on /blog, not the home
        // page — a redirect that drops the path loses every deep link.
        source: "/:path*",
        has: [{ type: "host", value: `www.${canonicalHost}` }],
        destination: `https://${canonicalHost}/:path*`,
        permanent: true,
      },
    ];
  },

  /*
   * The standard security headers, none of which existed before this. Set
   * here rather than relied on from the host or CDN in front of it — a CSP
   * has shown up in production before without this file setting one, which
   * means it comes from somewhere upstream that isn't this codebase, and
   * that layer is not guaranteed to add the others.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Tells browsers to only ever reach this site over HTTPS, even if
          // a link or a typed URL says http://. Two years, and covers
          // subdomains — there are none today, but adding one later should
          // not silently exclude it from this protection.
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          // Stops a browser from guessing a file's type from its content
          // and running it as something other than what the server declared
          // — the classic vector is a user-uploaded "image" executed as
          // script.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Refuses to let any other site frame this one, which is what
          // clickjacking depends on.
          { key: "X-Frame-Options", value: "DENY" },
          // Only sends the origin, not the full URL with its path, to a
          // site this one links out to — apartment slugs and admin paths
          // stay out of another site's referrer logs.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Explicitly denies the sensor-style APIs this site has no use
          // for, so an XSS that got this far still can't reach a visitor's
          // camera, mic or location.
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Restricts where scripts, frames and connections may come from, so
          // an injection that got onto the page still can't load outside
          // code, reframe the site or ship data elsewhere. See the csp note
          // above for why script-src keeps 'unsafe-inline'.
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
