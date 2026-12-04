import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FORMATS } from "@/content/formats";
import { Container, SectionHeading } from "@/components/ui/Section";
import {
  Broadcast,
  Cap,
  Messages,
  Mic,
  Presentation,
  Users,
} from "@/components/ui/Icons";
import {
  DownloadStepPreview,
  GenerateStepPreview,
  UploadStepPreview,
} from "@/components/product/ProductPreviews";

const FORMAT_ICONS = {
  mic: Mic,
  messages: Messages,
  presentation: Presentation,
  users: Users,
  cap: Cap,
  broadcast: Broadcast,
} as const;

type Step = {
  number: string;
  title: string;
  body: string;
  backdrop: string;
  preview: ReactNode;
  /** The reference alternates which half of the card carries the artwork. */
  textFirst: boolean;
};

const STEPS: Step[] = [
  {
    number: "Step 1",
    title: "Upload",
    body: "Upload your podcast, interview or long-form video.",
    backdrop: "/images/backdrops/panel-a.webp",
    preview: <UploadStepPreview />,
    textFirst: false,
  },
  {
    number: "Step 2",
    title: "Generate",
    body: "Let AI identify the most interesting moments and turn them into short clips.",
    backdrop: "/images/backdrops/panel-b.webp",
    preview: <GenerateStepPreview />,
    textFirst: true,
  },
  {
    number: "Step 3",
    title: "Download",
    body: "Preview and download your ready-to-share videos.",
    backdrop: "/images/backdrops/panel-c.webp",
    preview: <DownloadStepPreview />,
    textFirst: false,
  },
];

/**
 * "Three steps": chips naming what Zybble is for, then three photo cards.
 *
 * The cards alternate the order of their two halves the way the reference
 * does: the outer cards lead with the photo, the middle card leads with the
 * copy, so the eye zig-zags across the row. All three share one height — the
 * photo is a fixed 373px and the copy takes the rest — so their tops and
 * bottoms line up. Below `lg` the cards stack.
 */
export function WorkflowSteps({
  heading = true,
  /** Set on pages where this section sits above the fold, so the first
   *  backdrop (the LCP candidate) is not lazy-loaded. */
  eagerFirstImage = false,
}: {
  heading?: boolean;
  eagerFirstImage?: boolean;
}) {
  return (
    <section
      id="how-it-works"
      className="section-y scroll-mt-24"
      aria-labelledby={heading ? "workflow-heading" : undefined}
    >
      <Container>
        {heading ? (
          <SectionHeading
            eyebrow="How it works"
            lead="Three steps."
            trail="Then your clips are ready."
            id="workflow-heading"
          />
        ) : null}

        <ul
          className={cn(
            "flex flex-wrap items-center justify-center gap-3",
            heading && "mt-10 lg:mt-12",
          )}
        >
          {FORMATS.map((format) => {
            const Icon = FORMAT_ICONS[format.icon];
            return (
              <li
                key={format.id}
                className="flex h-[2.8125rem] items-center gap-2.5 rounded-pill bg-surface px-5 text-[1.1875rem] font-medium text-ink"
              >
                <Icon className="size-5 text-violet" />
                {format.label}
              </li>
            );
          })}
        </ul>

        <div className="relative mt-12 lg:mt-28">
          {/*
            The path the three steps sit on: one curve that leaves the first
            card, arcs over the gap, lands on the second, and does the same on
            the way to the third. It is drawn in a 1200-wide box that is
            stretched to the row, so its three landing points (x = 200, 600,
            1000) always fall on the centre of each card, and the stroke is
            kept at a constant width with `non-scaling-stroke`. Below `lg` the
            cards stack, and the order is already carried by "Step 1/2/3", so
            the curve is not drawn there.
          */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 96"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -top-[6rem] hidden h-[6rem] w-full text-violet/45 lg:block"
          >
            <path
              d="M200 95 C270 95 330 10 400 10 S530 95 600 95 S730 10 800 10 S930 95 1000 95"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeDasharray="2 9"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {[1, 2, 3].map((position) => (
            <span
              key={position}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-0 z-10 hidden size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet ring-4 ring-canvas lg:block",
                position === 1 && "left-1/6",
                position === 2 && "left-1/2",
                position === 3 && "left-5/6",
              )}
            />
          ))}

        <ol className="mx-auto grid max-w-[31rem] gap-5 lg:max-w-none lg:grid-cols-3">
          {STEPS.map((step, index) => {
            const eager = eagerFirstImage && index === 0;
            return (
              <li key={step.number} className="flex flex-col">
                {step.textFirst ? (
                  // Stacked below `lg` the middle card leads with its photo
                  // like the other two; the copy-first order is the `lg` row's.
                  <>
                    <StepCopy
                      step={step}
                      className="order-last rounded-b-tile lg:order-none lg:rounded-b-none lg:rounded-t-tile"
                    />
                    <StepMedia
                      step={step}
                      eager={eager}
                      className="order-first rounded-t-photo lg:order-none lg:rounded-b-photo"
                    />
                  </>
                ) : (
                  <>
                    <StepMedia
                      step={step}
                      eager={eager}
                      className="rounded-t-photo"
                    />
                    <StepCopy step={step} className="rounded-b-tile" />
                  </>
                )}
              </li>
            );
          })}
        </ol>
        </div>
      </Container>
    </section>
  );
}

function StepMedia({
  step,
  eager,
  className,
}: {
  step: Step;
  eager?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "@container relative flex aspect-[493/373] shrink-0 items-center justify-center overflow-hidden lg:aspect-auto lg:h-[23.3125rem]",
        className,
      )}
    >
      <Image
        src={step.backdrop}
        alt=""
        fill
        sizes="(max-width: 1024px) 100vw, 493px"
        priority={eager}
        className="object-cover saturate-[1.5] contrast-[1.06]"
      />
      <div
        className="mock-fit relative w-full max-w-[17.5rem]"
        style={{ "--fit": 83, "--mock-w": "17.5rem" } as CSSProperties}
      >
        {step.preview}
      </div>
    </div>
  );
}

function StepCopy({ step, className }: { step: Step; className?: string }) {
  return (
    <div className={cn("flex flex-1 flex-col bg-surface px-6 py-7 lg:p-[1.875rem]", className)}>
      <p className="text-[0.875rem] font-bold uppercase leading-none tracking-[0.157em] text-body">
        {step.number}
      </p>
      <h3 className="text-step mt-3.5 text-ink">{step.title}</h3>
      <p className="text-copy mt-3 text-body">{step.body}</p>
    </div>
  );
}
