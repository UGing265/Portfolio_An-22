import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stop `next dev` from writing AGENTS.md into the repo.
  agentRules: false,
  // Lets a phone open the dev server through a temporary Cloudflare tunnel. No effect in production.
  allowedDevOrigins: ["*.trycloudflare.com"],
  experimental: { agentUpgrade: false },
};

export default nextConfig;
