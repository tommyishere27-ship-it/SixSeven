import type { NextConfig } from "next";

// shortcut: no Content-Security-Policy yet — a strict one needs per-request
// nonces for Next's inline scripts and the storage host allowlisted, or it
// blocks product images. Add it once those are wired and tested in prod.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Load the Neon serverless driver + ws natively instead of bundling them;
  // webpack breaks ws's optional native bufferutil binding otherwise.
  serverExternalPackages: ["@neondatabase/serverless", "ws"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
