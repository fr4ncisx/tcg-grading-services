import type { NextConfig } from "next";

if (
  process.argv.includes("build") ||
  process.env.npm_lifecycle_event === "build"
) {
  (process.env as Record<string, string | undefined>).NODE_ENV = "production";
}

const isProduction = process.env.NODE_ENV === "production";

const securityHeaders = (): Array<{
  key: string;
  value: string;
}> => {
  const headers = [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
  ];

  if (isProduction) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    });
    // Content-Security-Policy dinámico con nonces delegado al Middleware (src/proxy.ts)
  }

  return headers;
};

const nextConfig: NextConfig = {
  experimental: {
    authInterrupts: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders(),
      },
    ];
  },
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
