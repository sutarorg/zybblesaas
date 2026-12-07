import path from "node:path";
import type { NextConfig } from "next";

/**
 * Security headers, production only.
 *
 * Development is left alone on purpose: the dev server needs `eval` for
 * source maps and a websocket for HMR, and a strict policy there only
 * teaches people to ignore the console.
 *
 * The Content-Security-Policy is a baseline, not a lockdown. Two limits are
 * worth stating plainly:
 *
 *  - `script-src` allows inline scripts. Next inlines its hydration and
 *    RSC payload, and a nonce has to be minted per request by a proxy —
 *    which a prerendered page cannot have. So this policy stops a script
 *    being loaded from anywhere else, and stops framing, plugins and
 *    off-site form posts; it does not stop an injected inline script.
 *  - `img-src` and `media-src` allow any HTTPS host, because clips and
 *    posters are served from signed R2 URLs and from whatever public
 *    domain the showcase bucket is given.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob: https:",
  // Supabase (auth and data), Cloudflare R2 (signed uploads) and Web3Forms
  // (the public contact form) are the only hosts the browser talks to
  // directly. Everything else goes through this origin.
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.r2.cloudflarestorage.com https://api.web3forms.com",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Sends only the origin on cross-origin requests, and the full URL
  // same-origin. A signed R2 URL in a Referer header is a capability leak.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  // The product uploads files; it never records from a camera or a
  // microphone, and nothing in it is location-aware.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  // Keeps dev screenshots identical to the production render.
  devIndicators: false,
  // The framework banner names the exact version to anyone who asks. It is
  // the first line of a vulnerability scan, and nothing here needs it.
  poweredByHeader: false,
  // The sandbox preview is served from a proxied host, which Next blocks from
  // dev resources by default. `127.0.0.1` and `localhost` are listed for the
  // same reason in the other direction: without them the dev server rejects
  // the HMR socket from a local browser and the page silently never hydrates,
  // so forms look broken. Development only — production is unaffected.
  allowedDevOrigins: ["*.e2b.app", "127.0.0.1", "localhost"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Pin the workspace root: the QA tooling installed at the parent level
    // adds a second lockfile that Turbopack would otherwise infer from.
    root: path.resolve(process.cwd()),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
