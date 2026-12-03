import Link from "next/link";
import type { ReactNode } from "react";
import type { ToolMeta } from "@/content/tools";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { LandingView } from "@/components/seo/LandingView";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Section";
import { Checklist, Section } from "@/components/seo/Blocks";
import { FinalCta } from "@/components/marketing/FinalCta";

/**
 * Shared frame for the free tools: breadcrumbs, schema, the calculator, and
 * an explicit statement of what the tool does and does not do.
 *
 * That last part is deliberate. Google's spam policies name "misleading
 * functionality" — a tool that promises something it does not deliver — as a
 * violation. Saying plainly what each calculator computes is both honest and
 * the thing that makes it useful.
 */
export function ToolPageLayout({
  tool,
  children,
  notes,
  related,
}: {
  tool: ToolMeta;
  children: ReactNode;
  notes?: ReactNode;
  related: Array<{ label: string; href: string; description: string }>;
}) {
  const trail = [
    { name: "Home", path: "/" },
    { name: "Tools", path: "/tools" },
    { name: tool.name, path: `/tools/${tool.slug}` },
  ];

  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(trail)])} />
      <LandingView
        path={`/tools/${tool.slug}`}
        pageType="tool"
        topic={tool.title}
      />

      <PageHero eyebrow="Free tool" title={tool.title} lede={tool.summary} />

      <Container className="pt-6">
        <Breadcrumbs trail={trail} />
      </Container>

      <Section>
        {children}

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="rounded-panel border border-line bg-white p-6">
            <h2 className="text-lg font-semibold text-ink">What it does</h2>
            <Checklist className="mt-4" columns={1} items={tool.does} />
          </div>
          <div className="rounded-panel border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold text-ink">
              What it does not do
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {tool.doesNot.map((item) => (
                <li
                  key={item}
                  className="flex gap-2.5 text-base leading-relaxed text-body"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.6rem] size-1.5 shrink-0 rounded-pill bg-muted"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {notes ? <div className="mt-10">{notes}</div> : null}

        <p className="mt-10 text-base leading-relaxed text-body">
          Everything runs in your browser. Nothing you type is sent anywhere,
          stored, or used for anything else. See the other{" "}
          <Link href="/tools" className="zy-link">
            free tools
          </Link>
          .
        </p>
      </Section>

      <Section tone="surface">
        <h2 className="text-subsection text-ink">Related</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex h-full flex-col rounded-card border border-line bg-white p-5 transition-colors duration-150 hover:border-line-strong"
              >
                <span className="text-base font-semibold text-ink">
                  {link.label}
                </span>
                <span className="mt-1.5 text-base leading-relaxed text-body">
                  {link.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <FinalCta
        headingLead="Done calculating?"
        headingTrail="Try it on a real video."
        body="Zybble turns long recordings into short clips with one-time credit packs. No subscription, no renewal."
        secondary={{ label: "Watch examples", href: "/examples" }}
      />
    </>
  );
}
