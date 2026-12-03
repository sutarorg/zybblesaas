import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps dev screenshots identical to the production render.
  devIndicators: false,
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
};

export default nextConfig;
