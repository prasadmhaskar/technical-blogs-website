import { readEnvironment } from "./lib/env.js";

const env = readEnvironment();
const config = {
  // The publishing integration test builds its own copy while a local site can stay running.
  distDir: process.env.PUBLICATION_CMS_TEST === "1" ? ".next-cms-test" : ".next",
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  experimental: { cpus: 2 },
  images: {
    remotePatterns: env.projectId
      ? [
          {
            protocol: "https",
            hostname: "cdn.sanity.io",
            pathname: "/images/" + env.projectId + "/" + env.dataset + "/**",
          },
        ]
      : [],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Content-Security-Policy",
            value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
          },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      ...["/studio/:path*", "/preview/:path*", "/api/:path*"].map((source) => ({
        source,
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      })),
    ];
  },
};
export default config;
