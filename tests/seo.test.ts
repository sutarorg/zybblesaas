import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import { CREDIT_PACKS } from "@/content/pricing";
import { ARTICLES } from "@/content/articles";
import { COMPETITORS } from "@/content/pages/competitors";
import { WORDMARK } from "@/components/ui/Logo";
import {
  organizationSchema,
  softwareApplicationSchema,
  websiteSchema,
} from "@/lib/schema";
import { metadata as homeMetadata } from "@/app/(marketing)/page";

/**
 * The site's name and icon as a search engine reads them.
 *
 * Google shows a site name above a result and a favicon beside it. Both come
 * from signals in the page, and both are easy to leave stale: the name falls
 * back to the bare domain when the signals disagree or are missing, and the
 * favicon is only re-read when its file changes. These tests pin the signals.
 */

const APP = path.join(process.cwd(), "src", "app");

function pngSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(path.join(APP, file));
  expect(bytes.subarray(0, 8).toString("binary")).toBe("\x89PNG\r\n\x1a\n");
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

describe("the site's name in search results", () => {
  it("is ZYBBLE in every field a search engine reads a name from", () => {
    // The wordmark the logo sets, and the name every metadata field uses.
    expect(SITE.wordmark).toBe("ZYBBLE");
    expect(WORDMARK).toBe(SITE.wordmark);

    // `WebSite.name` is the field Google takes the site name from.
    expect(websiteSchema().name).toBe("ZYBBLE");
    expect(organizationSchema().name).toBe("ZYBBLE");
    expect(softwareApplicationSchema(CREDIT_PACKS).name).toBe("ZYBBLE");
  });

  it("leads the home page title with the brand", () => {
    // `pageMetadata` sets an absolute title, so no template can append to it.
    const title = homeMetadata.title;
    expect(typeof title === "object" && title && "absolute" in title).toBe(true);
    const text = typeof title === "object" && title && "absolute" in title ? title.absolute : "";
    expect(text.startsWith("ZYBBLE — ")).toBe(true);
    expect(text.length).toBeLessThanOrEqual(60);
  });
});

describe("the favicon", () => {
  it("is the current mark at a size Google accepts", () => {
    // Google asks for a square larger than 48px; the older rule was a
    // multiple of 48. 192 is both.
    const icon = pngSize("icon.png");
    expect(icon.width).toBe(icon.height);
    expect(icon.width).toBeGreaterThan(48);
    expect(icon.width % 48).toBe(0);

    // iOS home-screen icon.
    expect(pngSize("apple-icon.png")).toEqual({ width: 180, height: 180 });
  });

  it("is also served as /favicon.ico, with a 48px entry", () => {
    // Crawlers that ignore the link tag request this path by name. A 404
    // there is why a favicon can sit unchanged in a search index.
    const bytes = readFileSync(path.join(APP, "favicon.ico"));
    expect(bytes.readUInt16LE(0)).toBe(0); // reserved
    expect(bytes.readUInt16LE(2)).toBe(1); // type 1: icon
    const count = bytes.readUInt16LE(4);
    expect(count).toBeGreaterThan(0);

    const sizes: Array<{ width: number; height: number }> = [];
    for (let index = 0; index < count; index += 1) {
      const entry = bytes.subarray(6 + index * 16, 22 + index * 16);
      const width = entry.readUInt8(0) || 256;
      const height = entry.readUInt8(1) || 256;
      const offset = entry.readUInt32LE(12);
      const signature = bytes.subarray(offset, offset + 4).toString("binary");
      // Every entry is a PNG or a BMP, the two formats an ICO may hold.
      expect(["\x89PNG", "BM"].includes(signature)).toBe(true);
      sizes.push({ width, height });
    }

    expect(sizes).toContainEqual({ width: 48, height: 48 });
    expect(sizes).toContainEqual({ width: 16, height: 16 });
    expect(sizes).toContainEqual({ width: 32, height: 32 });
  });
});

/** Every `page.tsx` under a directory, recursively. */
function pageFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...pageFiles(full));
    else if (entry.name === "page.tsx") files.push(full);
  }
  return files.sort();
}

function titleText(metadata: Metadata): string {
  const title = metadata.title;
  if (typeof title === "string") return title;
  if (title && "absolute" in title && typeof title.absolute === "string") {
    return title.absolute;
  }
  return "";
}

describe("what Google is given for every public page", () => {
  it("has a title and a description that fit the result, and names the site", async () => {
    const marketing = path.join(process.cwd(), "src", "app", "(marketing)");
    const files = pageFiles(marketing);
    expect(files.length).toBe(28);

    const pages: Array<{ route: string; metadata: Metadata }> = [];
    for (const file of files) {
      const route = path
        .relative(marketing, file)
        .replace(/\/page\.tsx$/, "")
        .replace(/^page\.tsx$/, "/");
      const pageModule = (await import(pathToFileURL(file).href)) as {
        metadata?: Metadata;
        generateMetadata?: (args: {
          params: Promise<Record<string, string>>;
        }) => Promise<Metadata>;
      };

      if (pageModule.metadata) {
        pages.push({ route, metadata: pageModule.metadata });
        continue;
      }

      // The two dynamic routes: one sample per slug the sitemap lists.
      expect(typeof pageModule.generateMetadata, route).toBe("function");
      const slugs = route.startsWith("blog/")
        ? ARTICLES.map((article) => article.slug)
        : COMPETITORS.map((competitor) => competitor.slug);
      for (const slug of slugs) {
        pages.push({
          route: `${route}/${slug}`,
          metadata: await pageModule.generateMetadata!({
            params: Promise.resolve({ slug }),
          }),
        });
      }
    }

    // 26 fixed pages, 15 articles and 8 comparisons.
    expect(pages.length).toBe(49);

    for (const { route, metadata } of pages) {
      const title = titleText(metadata);
      const description = metadata.description ?? "";
      const openGraph = metadata.openGraph as
        | { siteName?: string }
        | null
        | undefined;

      // Google shows roughly 60 characters of a title and 155–160 of a
      // description. A title of one or two words is the kind it replaces.
      expect(title.length, `${route} title: ${title}`).toBeGreaterThanOrEqual(15);
      expect(title.length, `${route} title: ${title}`).toBeLessThanOrEqual(60);
      expect(description.length, `${route} description`).toBeGreaterThanOrEqual(70);
      expect(description.length, `${route} description`).toBeLessThanOrEqual(160);
      expect(openGraph?.siteName, route).toBe("ZYBBLE");
      expect(metadata.alternates?.canonical, route).toBeDefined();
    }
  }, 60_000);
});
