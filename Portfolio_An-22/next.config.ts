import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stop `next dev` from writing AGENTS.md into the repo.
  agentRules: false,
  // Lets a phone open the dev server through a temporary Cloudflare tunnel. No effect in production.
  allowedDevOrigins: ["*.trycloudflare.com"],
  experimental: {
    agentUpgrade: false,
    // Pictures of up to 4 MB plus the form around them; Vercel itself stops at 4.5 MB.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
};

export default nextConfig;
