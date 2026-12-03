import Image from "next/image";
import type { ReactNode } from "react";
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

        <div className={cn("flex flex-col gap-5 lg:gap-6", withHeading && "mt-10 lg:mt-12")}>
          {blocks.map((block) => (
            <FeatureRow key={block.id} block={block} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function FeatureRow({ block }: { block: FeatureBlock }) {
  return (
    <article
      id={block.id}
      className="grid scroll-mt-28 overflow-hidden rounded-panel border border-line bg-surface lg:grid-cols-2"
    >
      <div
        className={cn(
          "flex flex-col justify-center px-6 py-9 sm:px-9 lg:px-11 lg:py-12",
          block.reversed && "lg:order-2",
        )}
      >
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
          {block.eyebrow}
        </p>
        <h3 className="text-subsection mt-2.5 text-ink">{block.title}</h3>
        <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-body">
          {block.body}
        </p>

        <ul className="mt-5 flex flex-col gap-2">
          {block.points.map((point) => (
            <li key={point} className="flex gap-2.5 text-base text-body">
              <span
                aria-hidden="true"
                className="mt-[0.5rem] size-1.5 shrink-0 rounded-pill bg-violet"
              />
              <span className="max-w-[46ch]">{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7">
          <ButtonLink href={block.cta.href} withArrow>
            {block.cta.label}
          </ButtonLink>
        </div>
      </div>

      <div
        className={cn(
          "relative flex min-h-[280px] items-center justify-center overflow-hidden px-6 py-10 sm:px-10 lg:min-h-[400px]",
          block.reversed && "lg:order-1",
        )}
      >
        <Image
          src={block.backdrop}
          alt=""
          width={1200}
          height={896}
          sizes="(max-width: 1024px) 100vw, 600px"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="relative flex w-full justify-center">
          {block.preview}
        </div>
      </div>
    </article>
  );
}
