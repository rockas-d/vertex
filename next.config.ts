import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Pin the workspace root so stray lockfiles above the repo are ignored.
  turbopack: {
    root: path.resolve(import.meta.dirname),
  },

  // Type checking runs through TypeScript 7 (`tsc` from @typescript/native) in the
  // build script. The `typescript` package is aliased to @typescript/typescript6 so
  // typescript-eslint and the editor keep a supported TS API, and Next cannot use it
  // for its built-in check.
  typescript: {
    ignoreBuildErrors: true,
  },

  experimental: {
    // Next's TS CLI path looks for `typescript/bin/tsc`, which the TS 6 compat
    // package does not ship (its binary is `tsc6`). Use the TS API path instead.
    useTypeScriptCli: false,
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
