import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // GA questions used to live under each week.
    return [
      { source: "/w/:slug/ga/:qid", destination: "/reflections/:slug/:qid", permanent: true },
      // The Prompt Kitchen's first address.
      { source: "/written/:path*", destination: "/prompt-kitchen/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      // The landing page art never changes in place, so nobody needs to fetch it twice.
      { source: "/art/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
};

export default nextConfig;
