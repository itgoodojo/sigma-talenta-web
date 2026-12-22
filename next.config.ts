import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Traced, self-contained output for the Docker runner stage.
  output: "standalone",
  images: {
    // CMS media URLs are stored as absolute URLs (media library), so allow
    // remote HTTPS hosts plus localhost for local media during development.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
  // The app has multiple root layouts (site + admin); enable a global 404 that
  // renders its own document for paths outside both.
  experimental: {
    globalNotFound: true,
  },
  // Locally-stored media (`/uploads/...`, dev storage) is proxied through this
  // app so previews and links are same-origin regardless of API CORS/CORP.
  async rewrites() {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "https://api.sigma-talenta.com";
    return [
      {
        source: "/uploads/:path*",
        destination: `${apiUrl}/uploads/:path*`,
      },
    ];
  },
  // Permanent redirects from the legacy WordPress site (sigma-talenta.com).
  // Locale-prefixed site lives at /{en,id}/...; old URLs keep working.
  async redirects() {
    return [
      { source: "/about", destination: "/en/about", statusCode: 301 },
      { source: "/contact", destination: "/en/contact", statusCode: 301 },
      { source: "/services", destination: "/en/manpower", statusCode: 301 },
      { source: "/services/:path*", destination: "/en/manpower", statusCode: 301 },
      { source: "/privacy-policy", destination: "/en/privacy-policy", statusCode: 301 },
      { source: "/testimonials", destination: "/en", statusCode: 301 },
      { source: "/terms-conditions", destination: "/en", statusCode: 301 },
      { source: "/blog", destination: "/en", statusCode: 301 },
      { source: "/blog/:path*", destination: "/en", statusCode: 301 },
      { source: "/2023/:path*", destination: "/en", statusCode: 301 },
      { source: "/jobs-listing", destination: "/en", statusCode: 301 },
      { source: "/jobs", destination: "/en", statusCode: 301 },
      { source: "/jobs/:path*", destination: "/en", statusCode: 301 },
      { source: "/user-login", destination: "/en", statusCode: 301 },
      { source: "/user-dashboard", destination: "/en", statusCode: 301 },
    ];
  },
};

export default nextConfig;
