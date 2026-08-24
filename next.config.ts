import type { NextConfig } from "next";
import { site } from "./src/data/site";

/**
 * Photos uploaded through the admin live on the storage host, so next/image
 * has to be told that host is allowed. Derived from SUPABASE_URL so there is
 * only one place to change it.
 */
const storageHost = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).hostname
  : undefined;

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
  images: {
    remotePatterns: storageHost
      ? [{ protocol: "https", hostname: storageHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },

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
