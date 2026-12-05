import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Publication-gated proxy handles public slashes; private endpoints stay unchanged.
  skipTrailingSlashRedirect: true,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
