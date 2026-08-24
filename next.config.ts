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

const nextConfig: NextConfig = {
  // Local verification runs against a single-connection test database.
  // Unset in normal use, so builds stay parallel.
  ...(process.env.BUILD_SINGLE_WORKER ? { experimental: { cpus: 1 } } : {}),
  images: { remotePatterns },

  async redirects() {
    return [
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
};

export default nextConfig;
