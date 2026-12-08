/**
 * Comparison pages: data, copy and wiring.
 *
 * These tests guard the things that break silently when a vendor is added:
 * a record without editorial copy or search metadata, a table cell that is
 * missing for one column, a hub that still says "four tools", a detail page
 * that shows the wrong verification date, a source link that points at a
 * third-party summary, a sitemap that misses the new URL, and an unknown slug
 * that answers 200 instead of 404.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  COMPARISON_ROWS,
  COMPARISON_TOOL_COUNT,
  COMPARISON_TOOL_COUNT_LABEL,
  COMPARISON_TOOL_COUNT_WORD,
  COMPETITORS,
  COMPETITORS_VERIFIED_ON,
  ZYBBLE_KEY,
  ZYBBLE_VERIFIED_ON,
  competitorBySlug,
  type Competitor,
} from "@/content/pages/competitors";
import { COMPARE_COPY, COMPARE_META, compareCopy, type CompareCopy } from "@/content/pages/compare";
import type { Block } from "@/content/articles/types";
import sitemap from "@/app/sitemap";
import ComparePage from "@/app/(marketing)/compare/page";
import * as compareRoute from "@/app/(marketing)/compare/[slug]/page";

/**
 * `next/link` needs the app router's context to render. The pages are only
 * being checked for the markup they produce, so the link is a plain anchor.
 */
vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");
  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: import("react").ReactNode;
    }) => h("a", { href, ...rest }, children),
  };
});

/** The five vendors added on 8 December 2026. */
const NEW_SLUGS = [
  "2short-ai-alternative",
  "descript-alternative",
  "riverside-alternative",
  "submagic-alternative",
  "veed-alternative",
] as const;

const NEW_VERIFIED_ON = "8 December 2026";

const ORIGINAL_SLUGS = [
  "opusclip-alternative",
  "klap-alternative",
  "vizard-alternative",
] as const;

/** Each vendor's own domains. Nothing else may be cited as a source. */
const OFFICIAL_DOMAINS: Record<string, string> = {
  "2short-ai-alternative": "2short.ai",
  "descript-alternative": "descript.com",
  "klap-alternative": "klap.app",
  "opusclip-alternative": "opus.pro",
  "riverside-alternative": "riverside.com",
  "submagic-alternative": "submagic.co",
  "veed-alternative": "veed.io",
  "vizard-alternative": "vizard.ai",
};

/** The four vendors whose figures were read from help pages as well. */
const SLUGS_WITH_HELP_SOURCES = [
  "descript-alternative",
  "riverside-alternative",
  "submagic-alternative",
  "veed-alternative",
] as const;

/**
 * The table as it was before the five vendors were added. The wording of the
 * existing cells is approved copy: adding a column must not rewrite it.
 */
const ORIGINAL_CELLS: Record<string, Record<string, string>> = {
  "How you pay": {
    zybble: "One-time pack",
    opusclip: "Monthly or yearly subscription",
    klap: "Monthly or yearly subscription",
    vizard: "Monthly or yearly subscription",
  },
  "What a unit buys": {
    zybble: "1 started minute of source",
    opusclip: "1 minute of source",
    klap: "1 generated short",
    vizard: "1 minute uploaded",
  },
  "Free tier": {
    zybble: "None",
    opusclip: "60 credits a month, watermarked",
    klap: "One video, preview and edit only",
    vizard: "60 credits a month, 720p",
  },
  "Lowest paid price": {
    zybble: "$9 once",
    opusclip: "$15 a month",
    klap: "$14.50 a month billed yearly",
    vizard: "$14.50 a month billed yearly",
  },
  "Unused allowance": {
    zybble: "Kept; credits do not expire",
    opusclip: "Monthly credits listed as lasting 60 days",
    klap: "Does not roll over",
    vizard: "Rolls over 2 months on paid plans",
  },
  "Publishing and scheduling": {
    zybble: "Not included",
    opusclip: "Scheduler on paid plans",
    klap: "Included on every plan",
    vizard: "Included on paid plans",
  },
  "Caption files": {
    zybble: "SRT and VTT with every clip",
    opusclip: "Not stated in the plan cards",
    klap: "Not stated in the plan cards",
    vizard: "Transcripts listed as a paid feature",
  },
  "Team seats": {
    zybble: "None",
    opusclip: "2 seats on Pro",
    klap: "Not stated in the plan cards",
    vizard: "$5 a month per extra seat on Business",
  },
};

const sitemapEntries = sitemap();
const sitemapPaths = new Set(sitemapEntries.map((entry) => new URL(entry.url).pathname));

const hubHtml = renderToStaticMarkup(createElement(ComparePage));
const hubText = htmlToText(hubHtml);

async function renderDetail(slug: string): Promise<string> {
  const element = await compareRoute.default({ params: Promise.resolve({ slug }) });
  return renderToStaticMarkup(element);
}

/** The visible text of rendered markup, for assertions about copy. */
function htmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

function isOfficial(url: string, domain: string): boolean {
  const host = new URL(url).hostname;
  return host === domain || host.endsWith(`.${domain}`);
}

/** Every string a block renders, so links and claims can be searched. */
function blockTexts(blocks: Block[]): string[] {
  const texts: string[] = [];
  for (const block of blocks) {
    switch (block.type) {
      case "p":
      case "h2":
      case "h3":
        texts.push(block.text);
        break;
      case "ul":
      case "ol":
      case "takeaways":
        texts.push(...block.items);
        break;
      case "callout":
        texts.push(block.title, block.text);
        break;
      case "table":
        texts.push(block.caption, ...block.columns, ...block.rows.flat());
        break;
    }
  }
  // A table's corner cell is deliberately empty; it is not missing copy.
  return texts.filter((text) => text.trim().length > 0);
}

function inlineLinks(blocks: Block[]): Array<{ label: string; href: string }> {
  const links: Array<{ label: string; href: string }> = [];
  for (const text of blockTexts(blocks)) {
    for (const match of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
      links.push({ label: match[1], href: match[2] });
    }
  }
  return links;
}

function copyTexts(copy: CompareCopy): string[] {
  return [
    copy.title,
    copy.description,
    copy.lede,
    copy.intro,
    ...copy.shortVersion,
    ...copy.whenAlternative,
    ...copy.whenZybble,
    copy.deepDiveTitle,
    ...blockTexts(copy.deepDive),
    ...copy.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ];
}

function recordTexts(competitor: Competitor): string[] {
  return [
    competitor.positioning,
    competitor.billingModel,
    competitor.billingUnit,
    ...competitor.plans.flatMap((plan) => [plan.name, plan.price, plan.includes, plan.notes ?? ""]),
    ...competitor.included,
    ...competitor.caveats,
    ...competitor.differs,
    ...(competitor.sources ?? []).map((source) => source.label),
  ];
}

/**
 * The three new pages where link import changes the comparison: 2short.ai and
 * VEED both describe a link workflow, and Submagic's page covers what a source
 * can be. Each of them says that Zybble takes a link.
 */
const LINK_IMPORT_SLUGS = [
  "2short-ai-alternative",
  "submagic-alternative",
  "veed-alternative",
] as const;

/** Zybble taking a link, in the record's own words. */
const ZYBBLE_TAKES_A_LINK =
  /Zybble (takes|accepts|imports)[^.]*\b(link|YouTube, TikTok or Twitch link)\b/i;

describe("competitor records", () => {
  it("registers the three original vendors and the five added on 8 December 2026", () => {
    expect([...COMPETITORS.map((competitor) => competitor.slug)].sort()).toEqual(
      [...ORIGINAL_SLUGS, ...NEW_SLUGS].sort(),
    );
    for (const slug of NEW_SLUGS) {
      expect(competitorBySlug(slug)?.name, slug).toBeTruthy();
    }
  });

  it("gives every record a unique slug and name", () => {
    expect(new Set(COMPETITORS.map((competitor) => competitor.slug)).size).toBe(COMPETITORS.length);
    expect(new Set(COMPETITORS.map((competitor) => competitor.name)).size).toBe(COMPETITORS.length);
  });

  it("dates the five new records to 8 December 2026 and the originals to the shared constant", () => {
    for (const slug of NEW_SLUGS) {
      expect(competitorBySlug(slug)?.verifiedOn, slug).toBe(NEW_VERIFIED_ON);
    }
    for (const slug of ORIGINAL_SLUGS) {
      expect(competitorBySlug(slug)?.verifiedOn, slug).toBe(COMPETITORS_VERIFIED_ON);
    }
    expect(COMPETITORS_VERIFIED_ON).toBe("3 December 2026");
    expect(ZYBBLE_VERIFIED_ON).toBe(NEW_VERIFIED_ON);
  });

  it("links every record to the vendor's own pricing page", () => {
    for (const competitor of COMPETITORS) {
      const domain = OFFICIAL_DOMAINS[competitor.slug];
      expect(domain, competitor.slug).toBeTruthy();
      expect(competitor.pricingUrl.startsWith("https://"), competitor.slug).toBe(true);
      expect(isOfficial(competitor.pricingUrl, domain), `${competitor.slug}: ${competitor.pricingUrl}`).toBe(true);
    }
  });

  it("cites only the vendor's own pages as sources", () => {
    for (const competitor of COMPETITORS) {
      const domain = OFFICIAL_DOMAINS[competitor.slug];
      for (const source of competitor.sources ?? []) {
        expect(source.label.trim().length, competitor.slug).toBeGreaterThan(0);
        expect(source.url.startsWith("https://"), source.url).toBe(true);
        expect(isOfficial(source.url, domain), `${competitor.slug}: ${source.url}`).toBe(true);
      }
    }
    for (const slug of SLUGS_WITH_HELP_SOURCES) {
      expect((competitorBySlug(slug)?.sources ?? []).length, slug).toBeGreaterThan(0);
    }
  });

  it("fills every field a comparison page renders", () => {
    for (const competitor of COMPETITORS) {
      const where = competitor.slug;
      expect(competitor.positioning.length, where).toBeGreaterThan(20);
      expect(competitor.billingModel.length, where).toBeGreaterThan(20);
      expect(competitor.billingUnit.length, where).toBeGreaterThan(20);
      expect(competitor.plans.length, where).toBeGreaterThan(0);
      for (const plan of competitor.plans) {
        expect(plan.name.trim().length, where).toBeGreaterThan(0);
        expect(plan.price.trim().length, where).toBeGreaterThan(0);
        expect(plan.includes.trim().length, where).toBeGreaterThan(0);
      }
      for (const field of [competitor.included, competitor.caveats, competitor.differs]) {
        expect(field.length, where).toBeGreaterThan(0);
        for (const line of field) {
          expect(line.trim().length, where).toBeGreaterThan(0);
        }
      }
    }
  });

  it("says Zybble takes a link on the records where it changes the comparison", () => {
    for (const slug of LINK_IMPORT_SLUGS) {
      const competitor = competitorBySlug(slug);
      expect(competitor, slug).toBeDefined();
      const mentions = recordTexts(competitor as Competitor).filter((text) =>
        ZYBBLE_TAKES_A_LINK.test(text),
      );
      expect(mentions.length, slug).toBeGreaterThan(0);
    }
  });
});

describe("comparison table data", () => {
  it("has a Zybble cell and a cell for every competitor in every row", () => {
    const expected = [ZYBBLE_KEY, ...COMPETITORS.map((competitor) => competitor.slug)];
    for (const row of COMPARISON_ROWS) {
      expect(Object.keys(row.cells).sort(), row.label).toEqual([...expected].sort());
      for (const key of expected) {
        expect(row.cells[key]?.trim().length, `${row.label} / ${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("keeps the eight original rows and their wording for the four existing columns", () => {
    expect(COMPARISON_ROWS.map((row) => row.label)).toEqual(Object.keys(ORIGINAL_CELLS));
    for (const row of COMPARISON_ROWS) {
      const original = ORIGINAL_CELLS[row.label];
      expect(row.cells[ZYBBLE_KEY], row.label).toBe(original.zybble);
      expect(row.cells["opusclip-alternative"], row.label).toBe(original.opusclip);
      expect(row.cells["klap-alternative"], row.label).toBe(original.klap);
      expect(row.cells["vizard-alternative"], row.label).toBe(original.vizard);
    }
  });

  it("counts Zybble plus every competitor, in words", () => {
    expect(COMPARISON_TOOL_COUNT).toBe(COMPETITORS.length + 1);
    expect(COMPARISON_TOOL_COUNT).toBe(9);
    expect(COMPARISON_TOOL_COUNT_WORD).toBe("nine");
    expect(COMPARISON_TOOL_COUNT_LABEL).toBe("Nine");
  });
});

describe("editorial copy", () => {
  it("has copy and search metadata for every competitor, and nothing extra", () => {
    const slugs = COMPETITORS.map((competitor) => competitor.slug);
    expect(COMPARE_COPY.map((copy) => copy.slug).sort()).toEqual([...slugs].sort());
    expect(Object.keys(COMPARE_META).sort()).toEqual([...slugs].sort());
    for (const slug of slugs) {
      expect(compareCopy(slug)?.slug, slug).toBe(slug);
      expect(COMPARE_META[slug]?.title, slug).toBeTruthy();
    }
  });

  it("gives every page three summary paragraphs, five cases each way, a deep dive and four FAQs", () => {
    for (const copy of COMPARE_COPY) {
      const where = copy.slug;
      expect(copy.shortVersion.length, where).toBe(3);
      expect(copy.whenAlternative.length, where).toBe(5);
      expect(copy.whenZybble.length, where).toBe(5);
      expect(copy.deepDive.length, where).toBeGreaterThanOrEqual(3);
      expect(copy.faqs.length, where).toBe(4);
      for (const text of copyTexts(copy)) {
        expect(text.trim().length, where).toBeGreaterThan(0);
      }
    }
  });

  it("builds deep-dive tables with a cell for every column", () => {
    for (const copy of COMPARE_COPY) {
      for (const block of copy.deepDive) {
        if (block.type !== "table") continue;
        expect(block.columns.length, copy.slug).toBeGreaterThanOrEqual(2);
        expect(block.rows.length, copy.slug).toBeGreaterThan(0);
        for (const row of block.rows) {
          expect(row.length, `${copy.slug}: ${block.caption}`).toBe(block.columns.length);
        }
      }
    }
  });

  it("points internal links at routes that exist in the sitemap", () => {
    let checked = 0;
    for (const copy of COMPARE_COPY) {
      for (const link of inlineLinks(copy.deepDive)) {
        expect(link.label.trim().length, copy.slug).toBeGreaterThan(0);
        expect(link.href.startsWith("/"), `${copy.slug}: ${link.href}`).toBe(true);
        const [routePath, fragment] = link.href.split("#");
        expect(sitemapPaths.has(routePath), `${copy.slug}: ${link.href}`).toBe(true);
        expect(fragment ?? "", `${copy.slug}: ${link.href}`).not.toMatch(/[?&\s]/);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(NEW_SLUGS.length);
  });

  it("keeps meta titles and descriptions within the search snippet budget", () => {
    for (const [slug, meta] of Object.entries(COMPARE_META)) {
      expect(meta.title.endsWith("Alternative"), slug).toBe(true);
      expect(meta.title.length, slug).toBeLessThanOrEqual(40);
      expect(meta.description.length, slug).toBeGreaterThanOrEqual(120);
      expect(meta.description.length, slug).toBeLessThanOrEqual(160);
      expect(meta.keywords.split(",").length, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it("mentions link import on the three pages where it changes the comparison", () => {
    for (const slug of LINK_IMPORT_SLUGS) {
      const copy = compareCopy(slug);
      expect(copy, slug).toBeDefined();
      const mentions = copyTexts(copy as CompareCopy).filter((text) =>
        /Zybble (takes|accepts|imports)[^.]*\b(link|YouTube, TikTok or Twitch link)\b/i.test(
          text,
        ),
      );
      expect(mentions.length, slug).toBeGreaterThan(0);
    }
  });
});

describe("the hub", () => {
  it("renders one column for Zybble and one for each competitor", () => {
    expect(hubHtml.match(/<th scope="col"/g)?.length).toBe(COMPETITORS.length + 2);
    expect(hubHtml.match(/<th scope="row"/g)?.length).toBe(COMPARISON_ROWS.length);
    expect(hubHtml.match(/<td /g)?.length).toBe(COMPARISON_ROWS.length * (COMPETITORS.length + 1));
  });

  it("shows every cell from the data, under the right heading", () => {
    for (const competitor of COMPETITORS) {
      expect(hubText.includes(competitor.name), competitor.name).toBe(true);
      expect(hubText.includes(`Read ${competitor.verifiedOn}`), competitor.name).toBe(true);
    }
    expect(hubText.includes(`Checked ${ZYBBLE_VERIFIED_ON}`)).toBe(true);
    for (const row of COMPARISON_ROWS) {
      expect(hubText.includes(row.label), row.label).toBe(true);
      for (const [key, cell] of Object.entries(row.cells)) {
        expect(hubText.includes(cell), `${row.label} / ${key}`).toBe(true);
      }
    }
  });

  it("shows one card per competitor, linking to its page", () => {
    for (const competitor of COMPETITORS) {
      const occurrences = hubHtml.split(`href="/compare/${competitor.slug}"`).length - 1;
      expect(occurrences, competitor.slug).toBe(1);
    }
  });

  it("links every vendor's pricing page in the source note", () => {
    for (const competitor of COMPETITORS) {
      expect(hubHtml.includes(`href="${competitor.pricingUrl}"`), competitor.slug).toBe(true);
    }
  });

  it("has no 'four tools' copy left", () => {
    expect(hubText).not.toMatch(/\b(all four|the four|four tools|four-way|four products)\b/i);
    expect(hubText.includes(`${COMPARISON_TOOL_COUNT_LABEL} tools.`)).toBe(true);
  });

  it("scrolls the table sideways inside its own box, with a sticky first column", () => {
    expect(hubHtml).toContain("overflow-x-auto");
    expect(hubHtml).toContain('role="region"');
    expect(hubHtml).toContain('aria-label="Comparison table"');
    expect(hubHtml).toContain('tabindex="0"');
    // One sticky header cell plus one per row.
    expect(hubHtml.match(/sticky left-0/g)?.length).toBe(COMPARISON_ROWS.length + 1);
    expect(hubHtml).toContain("min-w-[104rem]");
  });
});

describe("the detail route", () => {
  it("builds every registered slug", () => {
    expect(compareRoute.generateStaticParams()).toEqual(
      COMPETITORS.map((competitor) => ({ slug: competitor.slug })),
    );
  });

  it("closes the slug parameter, so an unknown slug is a 404 on its first request", () => {
    expect(compareRoute.unstable_paramMatching).toEqual({ slug: "not-found" });
  });

  it("renders each page with its own date, its sources and the rest of the field", async () => {
    for (const competitor of COMPETITORS) {
      const html = await renderDetail(competitor.slug);
      const text = htmlToText(html);
      const where = competitor.slug;

      expect(text.includes(`on ${competitor.verifiedOn}.`), where).toBe(true);
      expect(html.includes(`href="${competitor.pricingUrl}"`), where).toBe(true);
      for (const source of competitor.sources ?? []) {
        expect(html.includes(`href="${source.url}"`), `${where}: ${source.url}`).toBe(true);
      }
      for (const plan of competitor.plans) {
        expect(text.includes(plan.name), `${where}: ${plan.name}`).toBe(true);
        expect(text.includes(plan.price), `${where}: ${plan.price}`).toBe(true);
      }
      for (const other of COMPETITORS.filter((entry) => entry.slug !== competitor.slug)) {
        expect(html.includes(`href="/compare/${other.slug}"`), `${where} -> ${other.slug}`).toBe(true);
      }
      expect(html.includes('href="/compare"'), where).toBe(true);
      expect(text.includes(`All ${COMPARISON_TOOL_COUNT_WORD}, side by side`), where).toBe(true);
    }
  });

  it("shows the five new pages' own date and not the older one", async () => {
    for (const slug of NEW_SLUGS) {
      const text = htmlToText(await renderDetail(slug));
      expect(text.includes(NEW_VERIFIED_ON), slug).toBe(true);
      expect(text.includes(COMPETITORS_VERIFIED_ON), slug).toBe(false);
    }
  });

  it("uses the search metadata for the title, description and canonical URL", async () => {
    for (const competitor of COMPETITORS) {
      const metadata = await compareRoute.generateMetadata({
        params: Promise.resolve({ slug: competitor.slug }),
      });
      // `pageMetadata` sets an absolute title, so no template can append to it.
      const title =
        typeof metadata.title === "string"
          ? metadata.title
          : metadata.title && "absolute" in metadata.title
            ? metadata.title.absolute
            : undefined;
      expect(title, competitor.slug).toBe(COMPARE_META[competitor.slug].title);
      expect(metadata.description, competitor.slug).toBe(COMPARE_META[competitor.slug].description);
      expect(String(metadata.alternates?.canonical), competitor.slug).toContain(
        `/compare/${competitor.slug}`,
      );
    }
  });
});

describe("sitemap", () => {
  it("lists the hub and every comparison page, and nothing else under /compare", () => {
    expect(sitemapPaths.has("/compare")).toBe(true);
    const detail = [...sitemapPaths].filter((path) => path.startsWith("/compare/")).sort();
    expect(detail).toEqual(COMPETITORS.map((competitor) => `/compare/${competitor.slug}`).sort());
  });

  it("dates the comparison pages to the day the five vendors were added", () => {
    const byPath = new Map(
      sitemapEntries.map((entry) => [new URL(entry.url).pathname, entry] as const),
    );
    for (const path of ["/compare", ...COMPETITORS.map((competitor) => `/compare/${competitor.slug}`)]) {
      expect(new Date(byPath.get(path)?.lastModified ?? "").toISOString(), path).toBe(
        "2026-12-08T00:00:00.000Z",
      );
    }
  });
});
