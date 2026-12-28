import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mysql2 ships native-ish optional requires; keep it out of the bundler.
  serverExternalPackages: ["mysql2"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // The Same preview (and other tunnels) serve the dev server from their own origin:
  // Next.js 16 blocks /_next dev resources (HMR, chunks) from unknown origins by default.
  allowedDevOrigins: ["**.vercel.run", "**.same.dev", "**.same.new", "localhost", "*.localhost", "127.0.0.1"],
};

export default nextConfig;
