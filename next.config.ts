import type { NextConfig } from "next";

/**
 * Photos uploaded through the admin live on the storage host, so next/image
 * has to be told that host is allowed. Derived from SUPABASE_URL so there is
 * only one place to change it.
 */
const storageHost = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  // Local verification runs against a single-connection test database.
  // Unset in normal use, so builds stay parallel.
  ...(process.env.BUILD_SINGLE_WORKER ? { experimental: { cpus: 1 } } : {}),
  images: {
    remotePatterns: storageHost
      ? [{ protocol: "https", hostname: storageHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
};

export default nextConfig;
