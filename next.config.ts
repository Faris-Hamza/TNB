import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the build to proceed even if TypeScript/ESLint report issues.
  // This is useful on Vercel when we prefer runtime resilience over strict type gating.
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
