import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
// Read at build time, like .env.local itself. Signed pictures come from here; nothing else in the browser does.
const database = process.env.NEXT_PUBLIC_SUPABASE_URL;
const pictures = database ? ` ${new URL(database).origin}` : "";

// The landing is prerendered, so there is no nonce: inline scripts have to be allowed.
const policy = [
  "default-src 'self'",
  // wasm: the aircraft model's Meshopt decoder. eval: only for the dev server's error overlay.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // blob: the model's textures, and the editor shrinking a picture.
  `img-src 'self' data: blob:${pictures}`,
  "connect-src 'self' blob:",
  "font-src 'self'",
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = Object.entries({
  "Content-Security-Policy": policy,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
}).map(([key, value]) => ({ key, value }));

const nextConfig: NextConfig = {
  // Stop `next dev` from writing AGENTS.md into the repo.
  agentRules: false,
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // The journal became the blog; old links keep working, query and all.
  redirects: async () => [
    { source: "/posts", destination: "/blog", permanent: true },
    { source: "/posts/:slug", destination: "/blog/:slug", permanent: true },
  ],
  // Lets a phone open the dev server through a temporary Cloudflare tunnel. No effect in production.
  allowedDevOrigins: ["*.trycloudflare.com"],
  experimental: {
    agentUpgrade: false,
    // Pictures of up to 4 MB plus the form around them; Vercel itself stops at 4.5 MB.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
};

export default nextConfig;
