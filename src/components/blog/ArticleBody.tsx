import Image from "next/image";
import type { Block, ProductPreviewId } from "@/content/articles/types";
import { cn } from "@/lib/cn";
import { Alert, Check } from "@/components/ui/Icons";
import { ClipCarousel } from "@/components/marketing/ClipCarousel";
import {
  CaptionStudioPreview,
  ClipsWorkspacePreview,
  ExportPreview,
  GenerationSettingsPreview,
  MultiClipPreview,
} from "@/components/product/ProductPreviews";

const PREVIEWS: Record<
  ProductPreviewId,
  (props: { className?: string }) => React.JSX.Element
> = {
  "clips-workspace": ClipsWorkspacePreview,
  "generation-settings": GenerationSettingsPreview,
  captions: CaptionStudioPreview,
  export: ExportPreview,
  "multi-clip": MultiClipPreview,
};

/**
 * Renders an article's typed block list.
 *
 * Headings carry scroll margin so the sticky header never covers an anchor
 * target, and every h2 has a stable id used by the contents list.
 */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col">
      {blocks.map((block, index) => (
        <BlockView key={`${block.t}-${index}`} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.t) {
    case "p":
      return (
        <p className="mt-5 max-w-[68ch] text-md leading-[1.75] text-body first:mt-0">
          {block.text}
        </p>
      );

    case "h2":
      return (
        <h2
          id={block.id}
          className="text-subsection mt-12 scroll-mt-28 text-ink first:mt-0"
        >
          {block.text}
        </h2>
      );

    case "h3":
      return (
        <h3 className="mt-8 text-xl font-semibold text-ink">{block.text}</h3>
      );

    case "ul":
      return (
        <ul className="mt-5 flex max-w-[68ch] flex-col gap-2.5">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-[0.6rem] size-1.5 shrink-0 rounded-pill bg-violet"
              />
              <span className="text-md leading-[1.7] text-body">{item}</span>
            </li>
          ))}
        </ul>
      );

    case "ol":
      return (
        <ol className="mt-5 flex max-w-[68ch] flex-col gap-3">
          {block.items.map((item, index) => (
            <li key={item} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-xs font-semibold tabular-nums text-ink">
                {index + 1}
              </span>
              <span className="text-md leading-[1.7] text-body">{item}</span>
            </li>
          ))}
        </ol>
      );

    case "steps":
      return (
        <ol className="mt-6 flex flex-col gap-3">
          {block.items.map((item, index) => (
            <li
              key={item.title}
              className="flex gap-4 rounded-card border border-line bg-white p-5"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-violet-light text-sm font-semibold tabular-nums text-violet">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-base leading-relaxed text-body">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      );

    case "callout":
      return (
        <aside
          className={cn(
            "mt-7 rounded-card border p-5 sm:p-6",
            block.tone === "warning"
              ? "border-warning/40 bg-warning-soft"
              : "border-line bg-surface",
          )}
        >
          <p className="flex items-center gap-2 text-base font-semibold text-ink">
            {block.tone === "warning" ? (
              <Alert className="size-4 shrink-0 text-warning" />
            ) : (
              <Check className="size-4 shrink-0 text-violet" />
            )}
            {block.title}
          </p>
          <p className="mt-2 max-w-[66ch] text-base leading-relaxed text-body">
            {block.text}
          </p>
        </aside>
      );

    case "table":
      return (
        <figure className="mt-7">
          <div className="overflow-x-auto rounded-panel border border-line">
            <table className="w-full min-w-[34rem] border-collapse text-left">
              <caption className="sr-only">{block.caption}</caption>
              <thead>
                <tr className="bg-surface">
                  {block.columns.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="px-4 py-3 text-sm font-semibold text-ink"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.join("|")} className="border-t border-line bg-white">
                    {row.map((cell, index) =>
                      index === 0 ? (
                        <th
                          key={cell}
                          scope="row"
                          className="px-4 py-3 align-top text-base font-medium text-ink"
                        >
                          {cell}
                        </th>
                      ) : (
                        <td
                          key={`${row[0]}-${index}`}
                          className="px-4 py-3 align-top text-base text-body"
                        >
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figcaption className="mt-2 text-sm text-muted">
            {block.caption}
          </figcaption>
        </figure>
      );

    case "clips":
      return (
        <figure className="mt-10">
          {block.heading ? (
            <h3 className="text-xl font-semibold text-ink">{block.heading}</h3>
          ) : null}
          <div className="mt-4">
            <ClipCarousel />
          </div>
          <figcaption className="mt-3 text-sm leading-relaxed text-muted">
            Real sample clips, played from the file. Durations are measured,
            not estimated.
          </figcaption>
        </figure>
      );

    case "product": {
      const Preview = PREVIEWS[block.preview];
      return (
        <figure className="mt-8">
          <div className="relative flex items-center justify-center overflow-hidden rounded-panel border border-line px-5 py-8">
            <Image
              src="/images/backdrops/panel-a.webp"
              alt=""
              width={1200}
              height={896}
              sizes="(max-width: 1024px) 100vw, 700px"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="relative">
              <Preview />
            </div>
          </div>
          <figcaption className="mt-2 text-sm text-muted">
            {block.caption}
          </figcaption>
        </figure>
      );
    }

    default:
      return null;
  }
}
