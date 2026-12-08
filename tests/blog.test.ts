/**
 * Blog content and wiring.
 *
 * These tests guard the things that break silently when an article is added:
 * a slug without SEO metadata, a link to a page or an anchor that does not
 * exist, a reading time that no longer matches the text, a drawing that falls
 * back to the default, or a sitemap that misses the new URL.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ARTICLES,
  ARTICLE_CATEGORIES,
  ARTICLE_SLUGS,
  articleSections,
  articleWordCount,
  getArticle,
  type Article,
} from "@/content/articles";
import type { Block } from "@/content/articles/types";
import { ARTICLE_META } from "@/content/articles/meta";
import { ArticleArt } from "@/components/pages/ArticleArt";
import { blogPostingSchema, breadcrumbSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import sitemap from "@/app/sitemap";
import * as articleRoute from "@/app/(marketing)/blog/[slug]/page";

/** The articles added on 8 December 2026. */
const NEW_SLUGS = [
  "short-form-video-seo",
  "short-form-video-series",
  "short-form-video-analytics",
  "multilingual-short-video-localization",
  "product-demo-and-testimonial-videos",
] as const;

const newArticles = ARTICLES.filter((article) =>
  (NEW_SLUGS as readonly string[]).includes(article.slug),
);

/**
 * Where the five new articles are allowed to cite.
 *
 * Platform documentation, the platforms' own announcements, the W3C, the FTC
 * and one named benchmark study. A blog post that cites a content farm's
 * unsourced "rules" reads as authoritative to a search engine and is not, so
 * the allowlist is the point of the test.
 */
const PRIMARY_SOURCES = new Set([
  "about.fb.com",
  "about.instagram.com",
  "blog.youtube",
  "developers.google.com",
  "help.instagram.com",
  "metricool.com",
  "newsroom.tiktok.com",
  "support.google.com",
  "support.tiktok.com",
  "www.ftc.gov",
  "www.w3.org",
]);

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

function blockTexts(block: Block): string[] {
  switch (block.type) {
    case "p":
    case "h2":
    case "h3":
      return [block.text];
    case "ul":
    case "ol":
    case "takeaways":
      return block.items;
    case "callout":
      return [block.title, block.text];
    case "table":
      return [block.caption, ...block.columns, ...block.rows.flat()];
  }
}

/** Every string a reader can see, excluding the related-reading links. */
function articleStrings(article: Article): string[] {
  return [
    article.title,
    article.lede,
    article.description,
    ...article.body.flatMap(blockTexts),
    ...article.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ];
}

function inlineLinks(article: Article): Array<{ label: string; href: string }> {
  return articleStrings(article).flatMap((text) =>
    [...text.matchAll(LINK)].map((match) => ({ label: match[1], href: match[2] })),
  );
}

const MARKETING_DIR = path.join(process.cwd(), "src/app/(marketing)");

/** Element ids declared by the source of one marketing route. */
function routeAnchors(routePath: string): Set<string> {
  const dir = path.join(MARKETING_DIR, routePath === "/" ? "" : routePath);
  const files: string[] = [];
  const walk = (current: string) => {
    for (const entry of readdirSync(current)) {
      const full = path.join(current, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.tsx?$/.test(entry)) files.push(full);
    }
  };
  walk(dir);

  const ids = new Set<string>();
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/\bid="([a-z0-9-]+)"/g)) ids.add(match[1]);
  }
  return ids;
}

const sitemapEntries = sitemap();
const sitemapPaths = new Set(sitemapEntries.map((entry) => new URL(entry.url).pathname));

describe("article registry", () => {
  it("contains the five new articles", () => {
    expect(newArticles.map((article) => article.slug)).toEqual([...NEW_SLUGS]);
  });

  it("has unique, URL-safe slugs", () => {
    expect(ARTICLE_SLUGS).toEqual(ARTICLES.map((article) => article.slug));
    expect(new Set(ARTICLE_SLUGS).size).toBe(ARTICLES.length);
    for (const slug of ARTICLE_SLUGS) expect(slug).toMatch(/^[a-z0-9-]+$/);
  });

  it("looks articles up by slug", () => {
    for (const article of ARTICLES) expect(getArticle(article.slug)).toBe(article);
    expect(getArticle("no-such-article")).toBeUndefined();
  });

  it("uses a known category", () => {
    for (const article of ARTICLES) {
      expect(ARTICLE_CATEGORIES as readonly string[]).toContain(article.category);
    }
  });

  it("has a title, a description and a lede of sensible length", () => {
    for (const article of ARTICLES) {
      expect(article.title.length, article.slug).toBeGreaterThan(20);
      expect(article.title.length, article.slug).toBeLessThanOrEqual(100);
      expect(article.description.length, article.slug).toBeGreaterThanOrEqual(140);
      expect(article.description.length, article.slug).toBeLessThanOrEqual(160);
      expect(article.lede.length, article.slug).toBeGreaterThanOrEqual(100);
      expect(article.lede.length, article.slug).toBeLessThanOrEqual(260);
    }
  });

  it("has ISO dates, with the update no earlier than publication", () => {
    for (const article of ARTICLES) {
      expect(article.published, article.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.updated, article.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.updated >= article.published, article.slug).toBe(true);
    }
  });

  it("has no placeholder text", () => {
    const placeholders = /\b(lorem|ipsum|todo|tbd|tk|xxx)\b/i;
    for (const article of ARTICLES) {
      for (const text of articleStrings(article)) {
        expect(placeholders.test(text), `${article.slug}: ${text.slice(0, 40)}`).toBe(false);
      }
    }
  });
});

describe("search metadata", () => {
  it("has an entry for every article and no entry without one", () => {
    expect(Object.keys(ARTICLE_META).sort()).toEqual([...ARTICLE_SLUGS].sort());
  });

  it("keeps titles and descriptions inside search-result limits", () => {
    for (const article of ARTICLES) {
      const meta = ARTICLE_META[article.slug];
      expect(meta.title.length, article.slug).toBeGreaterThan(15);
      expect(meta.title.length, article.slug).toBeLessThanOrEqual(60);
      expect(meta.description.length, article.slug).toBeGreaterThanOrEqual(140);
      // One older description is 162 characters; the ceiling is the point at
      // which a result starts to be cut, with a little room for that one.
      expect(meta.description.length, article.slug).toBeLessThanOrEqual(165);
    }
  });

  it("keeps the five new descriptions within 160 characters", () => {
    for (const article of newArticles) {
      const meta = ARTICLE_META[article.slug];
      expect(meta.title.length, article.slug).toBeLessThanOrEqual(60);
      expect(meta.description.length, article.slug).toBeLessThanOrEqual(160);
    }
  });

  it("lists enough distinct keywords to be worth the tag", () => {
    for (const article of ARTICLES) {
      const keywords = ARTICLE_META[article.slug].keywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean);
      expect(keywords.length, article.slug).toBeGreaterThanOrEqual(4);
      expect(new Set(keywords.map((keyword) => keyword.toLowerCase())).size).toBe(
        keywords.length,
      );
    }
  });
});

describe("article structure", () => {
  it("gives every h2 a unique id for the table of contents", () => {
    for (const article of ARTICLES) {
      const sections = articleSections(article);
      expect(sections.length, article.slug).toBeGreaterThanOrEqual(5);
      for (const section of sections) expect(section.id).toMatch(/^[a-z0-9-]+$/);
      expect(new Set(sections.map((section) => section.id)).size).toBe(sections.length);
    }
  });

  it("opens with a paragraph and a key-takeaways box", () => {
    for (const article of ARTICLES) {
      expect(article.body[0].type, article.slug).toBe("p");
      expect(
        article.body.some((block) => block.type === "takeaways"),
        article.slug,
      ).toBe(true);
    }
  });

  it("keeps every table rectangular", () => {
    for (const article of ARTICLES) {
      for (const block of article.body) {
        if (block.type !== "table") continue;
        for (const row of block.rows) {
          expect(row.length, `${article.slug}: ${block.caption}`).toBe(block.columns.length);
        }
      }
    }
  });

  it("has at least three distinct questions in the FAQ", () => {
    for (const article of ARTICLES) {
      expect(article.faqs.length, article.slug).toBeGreaterThanOrEqual(3);
      const questions = article.faqs.map((faq) => faq.question);
      expect(new Set(questions).size).toBe(questions.length);
      for (const faq of article.faqs) {
        expect(faq.question.endsWith("?"), faq.question).toBe(true);
        expect(faq.answer.length, faq.question).toBeGreaterThan(80);
      }
    }
  });

  it("links to three related pages, none of them itself", () => {
    for (const article of ARTICLES) {
      expect(article.related.length, article.slug).toBe(3);
      const hrefs = article.related.map((item) => item.href);
      expect(new Set(hrefs).size).toBe(hrefs.length);
      expect(hrefs).not.toContain(`/blog/${article.slug}`);
    }
  });
});

describe("reading time", () => {
  it("is consistent with the word count", () => {
    for (const article of ARTICLES) {
      const wordsPerMinute = articleWordCount(article) / article.readingMinutes;
      // The ten older articles sit between 144 and 245 words per minute.
      expect(wordsPerMinute, article.slug).toBeGreaterThanOrEqual(140);
      expect(wordsPerMinute, article.slug).toBeLessThanOrEqual(250);
    }
  });

  it("puts the five new articles at 150 to 165 words per minute", () => {
    for (const article of newArticles) {
      const words = articleWordCount(article);
      const wordsPerMinute = words / article.readingMinutes;
      expect(words, article.slug).toBeGreaterThanOrEqual(1800);
      expect(wordsPerMinute, `${article.slug}: ${words} words`).toBeGreaterThanOrEqual(150);
      expect(wordsPerMinute, `${article.slug}: ${words} words`).toBeLessThanOrEqual(166);
    }
  });
});

describe("inline markup", () => {
  it("uses only links and bold, which the renderer understands", () => {
    for (const article of ARTICLES) {
      for (const text of articleStrings(article)) {
        const stripped = text.replace(LINK, "").replace(/\*\*/g, "");
        expect(/[[\]<>]/.test(stripped), `${article.slug}: ${text.slice(0, 60)}`).toBe(false);
        // A bare URL is not a link; the renderer would print it as text.
        expect(/https?:\/\//.test(stripped), `${article.slug}: ${text.slice(0, 60)}`).toBe(false);
      }
    }
  });

  it("labels every link", () => {
    for (const article of ARTICLES) {
      for (const link of inlineLinks(article)) {
        expect(link.label.trim().length, `${article.slug}: ${link.href}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("links", () => {
  it("points internal links at routes that exist in the sitemap", () => {
    for (const article of ARTICLES) {
      const hrefs = [
        ...inlineLinks(article).map((link) => link.href),
        ...article.related.map((item) => item.href),
      ];
      for (const href of hrefs) {
        if (href.startsWith("https://")) continue;
        expect(href.startsWith("/"), `${article.slug}: ${href}`).toBe(true);
        const [routePath, fragment] = href.split("#");
        expect(sitemapPaths.has(routePath), `${article.slug}: ${href}`).toBe(true);
        expect(fragment ?? "", `${article.slug}: ${href}`).not.toMatch(/[?&\s]/);
      }
    }
  });

  it("points fragment links at an id that the target page renders", () => {
    for (const article of ARTICLES) {
      const hrefs = [
        ...inlineLinks(article).map((link) => link.href),
        ...article.related.map((item) => item.href),
      ];
      for (const href of hrefs) {
        if (href.startsWith("https://") || !href.includes("#")) continue;
        const [routePath, fragment] = href.split("#");

        if (routePath.startsWith("/blog/")) {
          const target = getArticle(routePath.slice("/blog/".length));
          expect(target, href).toBeDefined();
          expect(
            articleSections(target as Article).map((section) => section.id),
            href,
          ).toContain(fragment);
          continue;
        }

        expect(routeAnchors(routePath).has(fragment), href).toBe(true);
      }
    }
  });

  it("links to other articles by their real slug", () => {
    for (const article of ARTICLES) {
      for (const link of inlineLinks(article)) {
        if (!link.href.startsWith("/blog/")) continue;
        expect(getArticle(link.href.slice("/blog/".length)), link.href).toBeDefined();
      }
    }
  });

  it("cites only primary sources in the five new articles", () => {
    for (const article of newArticles) {
      const external = inlineLinks(article).filter((link) => !link.href.startsWith("/"));
      expect(external.length, article.slug).toBeGreaterThanOrEqual(3);
      for (const link of external) {
        const url = new URL(link.href);
        expect(url.protocol, link.href).toBe("https:");
        expect(PRIMARY_SOURCES.has(url.hostname), `${article.slug}: ${link.href}`).toBe(true);
      }
    }
  });

  it("uses https for every external link in every article", () => {
    for (const article of ARTICLES) {
      for (const link of inlineLinks(article)) {
        if (link.href.startsWith("/")) continue;
        expect(() => new URL(link.href)).not.toThrow();
        expect(new URL(link.href).protocol, link.href).toBe("https:");
      }
    }
  });
});

describe("illustrations", () => {
  const render = (slug: string) =>
    renderToStaticMarkup(createElement(ArticleArt, { slug }));
  const fallback = render("not-an-article");

  it("draws an inline SVG for every article and for an unknown slug", () => {
    for (const article of ARTICLES) {
      expect(render(article.slug).startsWith("<svg"), article.slug).toBe(true);
    }
    expect(fallback.startsWith("<svg")).toBe(true);
  });

  it("uses one drawing per article", () => {
    // The default drawing belongs to the first article, so if any other
    // article fell back to it, two articles would share a drawing here.
    const drawings = ARTICLES.map((article) => render(article.slug));
    expect(new Set(drawings).size).toBe(ARTICLES.length);
    expect(drawings).toContain(fallback);
  });
});

describe("sitemap", () => {
  it("lists the index and every article", () => {
    expect(sitemapPaths.has("/blog")).toBe(true);
    for (const article of ARTICLES) {
      expect(sitemapPaths.has(`/blog/${article.slug}`), article.slug).toBe(true);
    }
  });

  it("dates each article by its last update", () => {
    const byPath = new Map(
      sitemapEntries.map((entry) => [new URL(entry.url).pathname, entry] as const),
    );
    for (const article of ARTICLES) {
      const entry = byPath.get(`/blog/${article.slug}`);
      expect(entry?.lastModified, article.slug).toBeDefined();
      expect(new Date(entry?.lastModified ?? "").toISOString(), article.slug).toBe(
        new Date(article.updated).toISOString(),
      );
    }
    const newest = ARTICLES.reduce(
      (latest, article) => (article.updated > latest ? article.updated : latest),
      ARTICLES[0].updated,
    );
    expect(new Date(byPath.get("/blog")?.lastModified ?? "").toISOString()).toBe(
      new Date(newest).toISOString(),
    );
  });

  it("contains no private route", () => {
    for (const routePath of sitemapPaths) {
      expect(routePath.startsWith("/dashboard")).toBe(false);
      expect(routePath.startsWith("/admin")).toBe(false);
      expect(routePath.startsWith("/api")).toBe(false);
      expect(routePath.startsWith("/auth")).toBe(false);
    }
  });
});

describe("the article route", () => {
  it("builds every registered slug", () => {
    expect(articleRoute.generateStaticParams()).toEqual(
      ARTICLE_SLUGS.map((slug) => ({ slug })),
    );
  });

  it("closes the slug parameter, so an unknown slug is a 404 on its first request", () => {
    expect(articleRoute.unstable_paramMatching).toEqual({ slug: "not-found" });
  });
});

describe("page metadata", () => {
  it("puts the article dates on an article card and on nothing else", () => {
    const article = newArticles[0];
    const meta = ARTICLE_META[article.slug];
    const card = pageMetadata({
      title: meta.title,
      description: meta.description,
      keywords: meta.keywords,
      path: `/blog/${article.slug}`,
      ogType: "article",
      publishedTime: article.published,
      modifiedTime: article.updated,
    });

    expect(card.title).toEqual({ absolute: meta.title });
    expect(card.description).toBe(meta.description);
    expect(card.keywords).toBe(meta.keywords);
    expect(card.alternates?.canonical).toBe(`/blog/${article.slug}`);
    expect(card.openGraph).toMatchObject({
      type: "article",
      publishedTime: article.published,
      modifiedTime: article.updated,
    });

    const index = pageMetadata({ title: "Blog", description: "D", path: "/blog" });
    expect(index.openGraph).toMatchObject({ type: "website" });
    expect(index.openGraph).not.toHaveProperty("publishedTime");
    expect(index.openGraph).not.toHaveProperty("modifiedTime");
  });
});

describe("structured data", () => {
  it("describes each article as a BlogPosting", () => {
    for (const article of ARTICLES) {
      const schema = blogPostingSchema({
        title: article.title,
        description: article.description,
        slug: article.slug,
        published: article.published,
        updated: article.updated,
        wordCount: articleWordCount(article),
      });
      expect(schema["@type"]).toBe("BlogPosting");
      expect(schema.headline).toBe(article.title);
      expect(schema.description).toBe(article.description);
      expect(schema.wordCount).toBe(articleWordCount(article));
      expect(schema.datePublished).toBe(article.published);
      expect(schema.dateModified).toBe(article.updated);
      expect(String(schema.url)).toContain(`/blog/${article.slug}`);
    }
  });

  it("builds a graph with a breadcrumb and no FAQPage", () => {
    const article = newArticles[0];
    const json = graph([
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
        { name: article.title, path: `/blog/${article.slug}` },
      ]),
      blogPostingSchema({
        title: article.title,
        description: article.description,
        slug: article.slug,
        published: article.published,
        updated: article.updated,
        wordCount: articleWordCount(article),
      }),
    ]);
    const parsed = JSON.parse(json) as { "@graph": Array<Record<string, unknown>> };
    expect(parsed["@graph"].map((node) => node["@type"])).toEqual([
      "BreadcrumbList",
      "BlogPosting",
    ]);
    expect(json).not.toContain("FAQPage");
  });
});
