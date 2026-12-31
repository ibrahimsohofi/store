import type { NextConfig } from "next";

// @netlify/plugin-nextjs packages the app from `.next/standalone`: the output must be standalone
// on Netlify. Locally it stays a normal build so `bun run start` (next start) keeps working.
const onNetlify = Boolean(process.env.NETLIFY || process.env.NETLIFY_DEV);

const nextConfig: NextConfig = {
  ...(onNetlify ? { output: "standalone" as const } : {}),
  // mysql2 ships native-ish optional requires; keep it out of the bundler.
  serverExternalPackages: ["mysql2"],
  // On Netlify, /_next/image is served by the Netlify Image CDN (the plugin rewrites it to
  // /.netlify/images), so the sharp/libvips binaries traced by Next (~37 MB) are dead weight in the
  // serverless bundle. Keeping them out cuts the function by ~40%.
  outputFileTracingExcludes: {
    "*": [
      "node_modules/@img/**",
      "node_modules/sharp/**",
    ],
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // The Same preview (and other tunnels) serve the dev server from their own origin:
  // Next.js 16 blocks /_next dev resources (HMR, chunks) from unknown origins by default.
  allowedDevOrigins: ["**.vercel.run", "**.same.dev", "**.same.new", "localhost", "*.localhost", "127.0.0.1"],
};

export default nextConfig;
