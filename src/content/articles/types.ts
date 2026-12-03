/**
 * Article content model.
 *
 * Articles are typed data rather than MDX so that every piece can be linted,
 * type-checked, counted and linked programmatically — and so a renderer
 * change applies to all of them at once.
 *
 * Editorial rules for anything added here:
 *  - Original analysis, not a summary of the top search results.
 *  - No invented statistics, no fabricated case studies, no made-up quotes.
 *  - Factual claims about third parties carry a reference to a primary source.
 *  - Author is the organisation. No fabricated personal bylines — Google's
 *    October 2026 helpful-content guidance names those as a quality signal
 *    working against you.
 */

export type Block =
  | { t: "p"; text: string }
  | { t: "h2"; text: string; id: string }
  | { t: "h3"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "steps"; items: Array<{ title: string; body: string }> }
  | {
      t: "callout";
      title: string;
      text: string;
      tone?: "info" | "warning";
    }
  | {
      t: "table";
      caption: string;
      columns: string[];
      rows: string[][];
    }
  | { t: "clips"; heading?: string }
  | { t: "product"; preview: ProductPreviewId; caption: string };

export type ProductPreviewId =
  | "clips-workspace"
  | "generation-settings"
  | "captions"
  | "export"
  | "multi-clip";

export type Reference = {
  label: string;
  url: string;
  /** What specifically this source supports. */
  supports: string;
};

export type Article = {
  slug: string;
  title: string;
  /** 140–160 characters. Used verbatim as the meta description. */
  description: string;
  /** Short label for cards and breadcrumbs. */
  category: "Guide" | "Explainer" | "Comparison" | "Pricing";
  /** ISO 8601 with timezone, required by Article structured data. */
  published: string;
  updated: string;
  /** Rounded from the rendered word count; see wordCount(). */
  readingMinutes: number;
  /** Three or four sentences a reader can act on without reading the piece. */
  takeaways: string[];
  body: Block[];
  references?: Reference[];
  /** Slugs of other articles, plus product routes. */
  related: Array<{ label: string; href: string; description: string }>;
};

/** Counts words in the prose blocks, for Article structured data. */
export function wordCount(article: Article): number {
  let text = `${article.title} ${article.description} ${article.takeaways.join(" ")}`;

  for (const block of article.body) {
    switch (block.t) {
      case "p":
      case "h2":
      case "h3":
        text += ` ${block.text}`;
        break;
      case "ul":
      case "ol":
        text += ` ${block.items.join(" ")}`;
        break;
      case "steps":
        text += ` ${block.items.map((i) => `${i.title} ${i.body}`).join(" ")}`;
        break;
      case "callout":
        text += ` ${block.title} ${block.text}`;
        break;
      case "table":
        text += ` ${block.caption} ${block.columns.join(" ")} ${block.rows.flat().join(" ")}`;
        break;
      default:
        break;
    }
  }

  return text.trim().split(/\s+/).length;
}

/** Headings marked with an id, for the on-page contents list. */
export function tableOfContents(article: Article) {
  return article.body
    .filter((block): block is Extract<Block, { t: "h2" }> => block.t === "h2")
    .map((block) => ({ id: block.id, text: block.text }));
}
