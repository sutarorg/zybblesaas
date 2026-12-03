import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container, SectionHeading } from "@/components/ui/Section";
import {
  DownloadStepPreview,
  GenerateStepPreview,
  UploadStepPreview,
} from "@/components/product/ProductPreviews";

type Step = {
  number: string;
  title: string;
  body: string;
  backdrop: string;
  preview: ReactNode;
  /** The reference alternates which half of the card carries the artwork. */
  mediaFirst: boolean;
};

const STEPS: Step[] = [
  {
    number: "Step 01",
    title: "Upload",
    body: "Upload your podcast, interview or long-form video.",
    backdrop: "/images/backdrops/panel-a.webp",
    preview: <UploadStepPreview />,
    mediaFirst: true,
  },
  {
    number: "Step 02",
    title: "Generate",
    body: "Let AI identify the most interesting moments and turn them into short clips.",
    backdrop: "/images/backdrops/panel-b.webp",
    preview: <GenerateStepPreview />,
    mediaFirst: false,
  },
  {
    number: "Step 03",
    title: "Download",
    body: "Preview and download your ready-to-share videos.",
    backdrop: "/images/backdrops/panel-c.webp",
    preview: <DownloadStepPreview />,
    mediaFirst: true,
  },
];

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
      className="section-y scroll-mt-24 bg-surface"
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

        <ol
          className={cn(
            "grid gap-5 lg:grid-cols-3 lg:gap-6",
            heading && "mt-10 lg:mt-12",
          )}
        >
          {STEPS.map((step, index) => {
            const eager = eagerFirstImage && index === 0;
            return (
              <li
                key={step.number}
                className="flex flex-col overflow-hidden rounded-panel border border-line bg-white"
              >
                {step.mediaFirst ? <StepMedia step={step} eager={eager} /> : null}
                <StepCopy step={step} />
                {step.mediaFirst ? null : <StepMedia step={step} eager={eager} />}
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}

function StepMedia({ step, eager }: { step: Step; eager?: boolean }) {
  return (
    <div className="relative flex min-h-[268px] flex-1 items-center justify-center overflow-hidden px-5 py-7">
      <Image
        src={step.backdrop}
        alt=""
        width={1200}
        height={896}
        sizes="(max-width: 1024px) 100vw, 380px"
        priority={eager}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="relative flex w-full justify-center">{step.preview}</div>
    </div>
  );
}

function StepCopy({ step }: { step: Step }) {
  return (
    <div className="px-5 py-6 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
        {step.number}
      </p>
      <h3 className="mt-2 text-2xl text-ink">{step.title}</h3>
      <p className="mt-2 text-base leading-relaxed text-body">{step.body}</p>
    </div>
  );
}
