import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { TOOLS } from "@/content/tools";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Section";
import { Section } from "@/components/seo/Blocks";
import { ChevronRight } from "@/components/ui/Icons";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  title: "Free video tools",
  description:
    "Three free browser-based calculators for short-form video: aspect ratio conversion, clip duration and platform limits, and repurposing volume projection.",
  path: "/tools",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools" },
];

export default function ToolsIndexPage() {
  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(TRAIL)])} />

      <PageHero
        eyebrow="Free tools"
        title="Three calculators that actually calculate."
        lede="No sign-up, no email, nothing sent anywhere. Each one runs entirely in your browser and each one says plainly what it does and does not work out."
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      <Section>
        <ul className="grid gap-5 lg:grid-cols-3">
          {TOOLS.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={`/tools/${tool.slug}`}
                className="group flex h-full flex-col rounded-panel border border-line bg-white p-6 transition-colors duration-150 hover:border-line-strong sm:p-7"
              >
                <h2 className="text-xl font-semibold text-ink">{tool.name}</h2>
                <p className="mt-2 text-base leading-relaxed text-body">
                  {tool.summary}
                </p>
                <ul className="mt-5 flex flex-1 flex-col gap-2">
                  {tool.does.slice(0, 3).map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55rem] size-1.5 shrink-0 rounded-pill bg-violet"
                      />
                      <span className="text-base leading-snug text-body">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <span className="mt-6 inline-flex items-center gap-1.5 text-base font-medium text-violet">
                  Open the calculator
                  <ChevronRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 max-w-[72ch] rounded-panel border border-line bg-surface p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink">
            Why these and not more
          </h2>
          <p className="mt-2 text-base leading-relaxed text-body">
            A free tool that exists only to rank for a keyword, and produces a
            decorative result nobody can act on, is worse than no tool. These
            three do arithmetic that is genuinely fiddly to do in your head and
            genuinely useful when cutting short-form video. When there is a
            fourth worth building, it will appear here.
          </p>
        </div>
      </Section>

      <FinalCta
        headingLead="The calculators are free."
        headingTrail="So is deciding later."
        body="Zybble turns long videos into short clips with one-time credit packs — no subscription and nothing to cancel."
        secondary={{ label: "See how it works", href: "/how-it-works" }}
      />
    </>
  );
}
