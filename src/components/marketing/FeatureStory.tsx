import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import {
  CaptionStudioPreview,
  ExportPreview,
  MultiClipPreview,
} from "@/components/product/ProductPreviews";

export type FeatureBlock = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  cta: { label: string; href: string };
  backdrop: string;
  preview: ReactNode;
  /** false = text left / image right, true = image left / text right */
  reversed: boolean;
};

export const FEATURE_BLOCKS: FeatureBlock[] = [
  {
    id: "multi-clip",
    eyebrow: "Highlights",
    title: "One video. Multiple short clips.",
    body: "Zybble works through the whole recording, scores the moments that hold attention on their own, and cuts each one into its own short clip. You pick how many to generate, then keep the ones worth posting.",
    points: [
      "Automatic highlight detection across the full timeline",
      "Several clips from a single upload, not one best guess",
      "Supported reframing to vertical, square and the other supported ratios",
    ],
    cta: { label: "See how it works", href: "/how-it-works" },
    backdrop: "/images/backdrops/panel-a.webp",
    preview: <MultiClipPreview />,
    reversed: false,
  },
  {
    id: "captions",
    eyebrow: "Captions",
    title: "Captions that keep people watching.",
    body: "Most short-form video is watched on mute, so every clip is captioned from the speech in your recording. Adjust the supported caption styling before you export, and take the caption file with you if you need it.",
    points: [
      "Automatic captions generated from the audio",
      "Supported caption customization before export",
      "SRT and VTT exports where available for the clip",
    ],
    cta: { label: "Explore features", href: "/features" },
    backdrop: "/images/backdrops/panel-b.webp",
    preview: <CaptionStudioPreview />,
    reversed: true,
  },
  {
    id: "export",
    eyebrow: "Export",
    title: "Your clips, ready to share.",
    body: "Preview every clip before you commit to it, make the basic adjustments Zybble supports, then download an MP4. Nothing is published for you — the files are yours to post wherever you want.",
    points: [
      "Preview each clip in full before downloading",
      "Basic customization and supported aspect ratios",
      "MP4 downloads, plus the implemented caption exports",
    ],
    cta: { label: "See pricing", href: "/pricing" },
    backdrop: "/images/backdrops/panel-c.webp",
    preview: <ExportPreview />,
    reversed: false,
  },
];

/**
 * "One upload": three alternating rows, each a grey text tile beside a photo
 * tile carrying a floating product card.
 *
 * The rows alternate sides and are spaced so the eye reads them one at a
 * time. The bullet list is off by default — the homepage rows are copy,
 * action, picture — and `/features` switches it back on, where the detail is
 * the point of the page.
 */
export function FeatureStorySection({
  blocks = FEATURE_BLOCKS,
  withHeading = true,
}: {
  blocks?: FeatureBlock[];
  withHeading?: boolean;
}) {
  return (
    <section id="features" className="section-y scroll-mt-24">
      <Container>
        {withHeading ? (
          <SectionHeading
            eyebrow="Features"
            lead="One upload."
            trail="Everything you need to post from it."
          />
        ) : null}

        <div
          className={cn(
            "flex flex-col gap-10 lg:gap-16",
            withHeading && "mt-12 lg:mt-14",
          )}
        >
          {blocks.map((block) => (
            <FeatureRow key={block.id} block={block} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function FeatureRow({
  block,
  showPoints = false,
}: {
  block: FeatureBlock;
  showPoints?: boolean;
}) {
  return (
    <article
      id={block.id}
      className="grid scroll-mt-28 overflow-hidden rounded-tile lg:grid-cols-2"
    >
      <div
        className={cn(
          "flex flex-col justify-center bg-surface px-6 py-10 sm:px-10 lg:px-[3.125rem] lg:py-12",
          block.reversed && "lg:order-2",
        )}
      >
        <p className="text-[0.875rem] font-bold uppercase leading-none tracking-[0.111em] text-body">
          {block.eyebrow}
        </p>
        <h3 className="text-feature mt-4 text-ink">{block.title}</h3>
        <p className="text-copy mt-5 max-w-[40rem] text-body">{block.body}</p>

        {showPoints ? (
          <ul className="mt-5 flex flex-col gap-2">
            {block.points.map((point) => (
              <li key={point} className="text-copy flex gap-2.5 text-body">
                <span
                  aria-hidden="true"
                  className="mt-[0.6rem] size-1.5 shrink-0 rounded-pill bg-violet"
                />
                <span className="max-w-[46ch]">{point}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-8">
          <ButtonLink href={block.cta.href} size="lg" withArrow>
            {block.cta.label}
          </ButtonLink>
        </div>
      </div>

      <div
        className={cn(
          "@container relative flex aspect-[760/534] items-center justify-center overflow-hidden lg:aspect-auto lg:h-[33.375rem]",
          block.reversed && "lg:order-1",
        )}
      >
        <Image
          src={block.backdrop}
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 760px"
          className="object-cover saturate-[1.5] contrast-[1.06]"
        />
        <div
          className="mock-fit relative w-full max-w-[20.625rem]"
          style={{ "--fit": 80, "--mock-w": "20.625rem" } as CSSProperties}
        >
          {block.preview}
        </div>
      </div>
    </article>
  );
}
