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
 * The four typefaces the processing provider burns into captions
 * (`caption_style.font`): Montserrat, Anton, Bebas Neue and Poppins.
 *
 * Self-hosted from ./fonts for the same two reasons as Figtree — the build
 * never reaches Google and neither does the browser — and because the
 * caption previews are drawings in CSS: a preview set in the wrong typeface
 * describes a clip that does not exist. Loaded here, once, and exposed as
 * CSS variables that the caption renderer reads by the provider's own font
 * name, so the Font control and the preview cannot disagree.
 */
const Montserrat = localFont({
  src: [
    { path: "./fonts/montserrat-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/montserrat-latin-800-normal.woff2", weight: "800", style: "normal" },
    { path: "./fonts/montserrat-latin-900-normal.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-montserrat",
  display: "swap",
});

const Anton = localFont({
  src: "./fonts/anton-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const BebasNeue = localFont({
  src: "./fonts/bebas-neue-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-bebas-neue",
  display: "swap",
});

const Poppins = localFont({
  src: [
    { path: "./fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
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
    default: `${SITE.wordmark} — ${SITE.shortDescription}`,
    template: `%s | ${SITE.wordmark}`,
  },
  description: SITE.description,
  applicationName: SITE.wordmark,
  openGraph: {
    type: "website",
    siteName: SITE.wordmark,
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
      className={`${Figtree.variable} ${GeistMono.variable} ${Montserrat.variable} ${Anton.variable} ${BebasNeue.variable} ${Poppins.variable} h-full`}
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
