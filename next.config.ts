import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Publication-gated proxy handles public slashes; private endpoints stay unchanged.
  skipTrailingSlashRedirect: true,
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/admin/progress": ["./docs/HANDOFF-PLAN.md", "./docs/handoff-routes/manifest.json"],
  },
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
