/**
 * Article content model.
 *
 * Articles are structured data rather than MDX: the renderer in
 * `components/pages/ArticleBody.tsx` turns blocks into the page's own
 * components, so an article can never drift from the design system or ship
 * raw HTML.
 *
 * Inline markup inside text is deliberately tiny:
 *   [label](/path)   an internal link
 *   **bold**         emphasis
 */

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string; id: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption: string; columns: string[]; rows: string[][] }
  | { type: "callout"; title: string; text: string }
  | { type: "takeaways"; items: string[] };

export type Article = {
  slug: string;
  title: string;
  /** 140–160 characters, used for the meta description and the lede fallback. */
  description: string;
  category: "Guide" | "Explainer" | "Comparison" | "Pricing";
  /** One-sentence promise shown under the title. */
  lede: string;
  published: string;
  updated: string;
  /** Used for the reading-time label and the BlogPosting wordCount. */
  readingMinutes: number;
  body: Block[];
  faqs: Array<{ question: string; answer: string }>;
  related: Array<{ label: string; href: string; description: string }>;
};

/** Every word a reader sees, for the wordCount in structured data. */
export function articleText(article: Article): string {
  const parts: string[] = [article.title, article.lede];
  for (const block of article.body) {
    switch (block.type) {
      case "p":
      case "h2":
      case "h3":
        parts.push(block.text);
        break;
      case "ul":
      case "ol":
      case "takeaways":
        parts.push(...block.items);
        break;
      case "callout":
        parts.push(block.title, block.text);
        break;
      case "table":
        parts.push(block.caption, ...block.columns);
        for (const row of block.rows) parts.push(...row);
        break;
    }
  }
  for (const faq of article.faqs) parts.push(faq.question, faq.answer);
  return parts.join(" ");
}

export function articleWordCount(article: Article): number {
  return articleText(article)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*/g, "")
    .split(/\s+/)
    .filter(Boolean).length;
}

/** The h2 headings, for the table of contents. */
export function articleSections(article: Article): Array<{ id: string; text: string }> {
  return article.body
    .filter((block): block is Extract<Block, { type: "h2" }> => block.type === "h2")
    .map((block) => ({ id: block.id, text: block.text }));
}
