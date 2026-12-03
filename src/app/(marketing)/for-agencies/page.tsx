import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { CREDIT_PACKS } from "@/content/pricing";
import {
  SOLUTIONS,
  SOLUTION_FAQS,
  SOLUTION_RELATED,
} from "@/content/solutions";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { LandingView } from "@/components/seo/LandingView";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import {
  Callout,
  Checklist,
  DataTable,
  Heading,
  ProseSplit,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

const PAGE = SOLUTIONS["for-agencies"];

export const metadata: Metadata = pageMetadata({
  title: PAGE.title,
  description: PAGE.description,
  path: `/${PAGE.slug}`,
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: PAGE.crumb, path: `/${PAGE.slug}` },
];

export default function ForAgenciesPage() {
  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(TRAIL)])} />
      <LandingView
        path={`/${PAGE.slug}`}
        pageType="solution"
        topic={PAGE.primaryTopic}
      />

      <PageHero
        eyebrow="For agencies"
        title="Clip production across a roster, without a seat licence."
        lede="Most clipping tools price for a team that uses them every day. Agency clip work is lumpier than that — three clients this month, one the next. Credits bought once fit that shape better than a subscription does."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              See credit packs
            </ButtonLink>
            <ButtonLink href="/compare" variant="secondary" size="lg">
              Compare the alternatives
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- where it breaks ---- */}
      <Section>
        <ProseSplit
          aside={
            <Callout title="The seat problem">
              A per-seat subscription assumes steady usage. Agency clip work is
              bursty by nature: an event month, then a quiet month, then a new
              client with a back catalogue. Seats charge the same either way,
              which is why the licence is often the first thing cut and the
              work goes back to being done by hand.
            </Callout>
          }
        >
          <h2 className="!mt-0">Where clip production breaks in an agency</h2>
          <p>
            Clipping is almost always the deliverable that gets promised in the
            pitch and quietly deprioritised in delivery. It is not difficult
            work, it is just time-consuming work that scales linearly with the
            number of clients, and it competes with everything that has a
            harder deadline.
          </p>
          <p>
            The second problem is attribution. When a tool is billed monthly
            per seat, the cost is a line item nobody can assign to a client. It
            becomes overhead, and overhead gets questioned. A credit cost shown
            before a job runs is a number you can record against the client it
            belongs to.
          </p>

          <h2>What this changes, and what it does not</h2>
          <p>
            What it changes: you buy credits once, draw them down per job, and
            the cost of each job is visible before you commit to it. Nothing
            renews, so a quiet month costs nothing, and there is no annual
            commitment to justify at renewal time.
          </p>
          <p>
            What it does not change: the review step. Somebody still watches
            the candidates and decides which ones carry the client&apos;s name.
            Zybble shortens the production, not the judgment — and on client
            work the judgment is the part you are being paid for.
          </p>
        </ProseSplit>
      </Section>

      {/* ---- billing fit ---- */}
      <Section tone="surface">
        <Heading
          eyebrow="Billing"
          lead="How a one-time model"
          trail="behaves on client work."
          align="left"
        />

        <DataTable
          className="mt-10 bg-white"
          caption="How subscription and one-time credit models behave in agency billing"
          columns={["Situation", "Per-seat subscription", "One-time credits"]}
          rows={[
            [
              "A quiet month",
              "Charged in full",
              "Nothing charged; the balance waits",
            ],
            [
              "Onboarding a new client",
              "Often a new seat",
              "Draw from the existing balance",
            ],
            [
              "Attributing cost to a client",
              "Apportioned from overhead",
              "Job cost is shown before the job runs",
            ],
            [
              "Losing a client mid-term",
              "Committed until renewal",
              "Unused credits stay available",
            ],
            [
              "A back-catalogue project",
              "May need a tier upgrade",
              "Buy another pack for that project",
            ],
            [
              "End of the contract year",
              "Renewal negotiation",
              "Nothing to renew",
            ],
          ]}
        />

        <p className="mt-6 max-w-[72ch] text-base leading-relaxed text-body">
          The packs are {CREDIT_PACKS.map((pack) => `$${pack.priceUsd} for ${pack.credits} credits`).join(", ")}
          . Every pack unlocks the same product — there is no agency tier,
          because there are no tiers.
        </p>
      </Section>

      {/* ---- the honest limitations ---- */}
      <Section id="limitations">
        <Heading
          eyebrow="Before you commit"
          lead="What Zybble"
          trail="does not do for agencies."
          lede="These are the things that would stop a lot of agencies from using it today. Better to read them here than discover them in week two."
        />

        <div className="mx-auto mt-10 max-w-[56rem] rounded-panel border border-line bg-surface p-6 sm:p-8">
          <Checklist
            columns={1}
            items={[
              "No client workspaces. Projects are separated within one account, but there is no formal client isolation or client-facing login.",
              "No per-seat permissions or roles. Everyone with the account credentials sees everything in it.",
              "No white-labelled portal. Exported MP4s carry no Zybble branding, but there is nothing client-facing to brand.",
              "No public API, so clip production cannot be automated into an existing pipeline.",
              "No publishing or scheduling. Zybble produces files; distribution stays in whatever you already use.",
              "No volume contract or negotiated rate — you buy another pack at list price.",
            ]}
          />
          <p className="mt-6 text-base leading-relaxed text-body">
            If any of the first four are hard requirements, a tool with a
            documented API and team workspaces is the better fit right now. The{" "}
            <Link href="/compare" className="zy-link">
              comparison pages
            </Link>{" "}
            set out which of the alternatives offer them and what they charge.
          </p>
        </div>
      </Section>

      <Faq items={SOLUTION_FAQS[PAGE.slug]} />

      <RelatedLinks
        title="Useful next"
        lede="Source material, economics and the honest competitive picture."
        links={SOLUTION_RELATED[PAGE.slug]}
      />

      <FinalCta
        headingLead="Try it on"
        headingTrail="one client's footage."
        body="A $9 pack and one real recording is enough to tell whether the output meets the standard you put your name on."
        secondary={{ label: "Compare alternatives", href: "/compare" }}
      />
    </>
  );
}
