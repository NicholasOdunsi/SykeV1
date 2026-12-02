import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The product home does not exist yet. Until it does, the design system is the front door.
  async redirects() {
    return [{ source: "/", destination: "/design", permanent: false }]
  },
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
