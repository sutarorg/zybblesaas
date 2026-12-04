import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SITE } from "@/content/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, organizationSchema, websiteSchema } from "@/lib/schema";

/**
 * Figtree, self-hosted from the static files in ./fonts (copied from the
 * @fontsource/figtree package, SIL OFL 1.1 — see ./fonts/FIGTREE-LICENSE.txt).
 * Loaded through next/font/local rather than next/font/google so the build
 * never depends on reaching Google, and so the browser never does either.
 */
const Figtree = localFont({
  src: [
    { path: "./fonts/figtree-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/figtree-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/figtree-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/figtree-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-figtree",
  display: "swap",
});

/**
 * Root layout: document shell only.
 *
 * The site header and footer live in `(marketing)/layout.tsx` rather than
 * here, so the authentication pages in `(auth)` can present a focused,
 * distraction-free surface without the marketing navigation. Route groups do
 * not appear in the URL, so every public path is unchanged.
 */

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.shortDescription}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#fbfbfd",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${Figtree.variable} ${GeistMono.variable} h-full`}
      // globals.css sets `scroll-behavior: smooth` on the root; this tells
      // the router to switch it off while it moves between pages.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-canvas">
        {/* Site-wide identity. Page graphs reference these by @id rather than
            repeating them. */}
        <JsonLd json={graph([organizationSchema(), websiteSchema()])} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-violet focus:px-4 focus:py-2.5 focus:text-base focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
