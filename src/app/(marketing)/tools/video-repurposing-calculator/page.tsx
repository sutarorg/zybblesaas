import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { RepurposingCalculator } from "@/components/site/RepurposingCalculator";
import { CREDIT_PACKS, pricePerCredit } from "@/content/pricing";
import {
  Band,
  ClosingBand,
  Head,
  Note,
  PageTitle,
  SpecTable,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "Video Repurposing Calculator",
  description:
    "Estimate how many short videos you could create from your recordings and calculate the editing hours required to produce them manually.",
  keywords:
    "video repurposing calculator, content repurposing calculator, video editing time calculator, creator productivity calculator",
  path: "/tools/video-repurposing-calculator",
});

const PACK_TABLE = {
  caption: "The three credit packs",
  columns: ["Pack", "Price", "Credits", "Per credit", "Minutes of source"],
  rows: CREDIT_PACKS.map((pack) => [
    pack.name,
    `$${pack.priceUsd} once`,
    String(pack.credits),
    pricePerCredit(pack),
    `${pack.credits} minutes`,
  ]),
};

const RULES = [
  {
    title: "One credit per started minute",
    body: "A 42-minute recording costs 42 credits. A 61-second video costs 2, because it has started a second minute. Every job costs at least one credit.",
  },
  {
    title: "Each recording rounds up separately",
    body: "Ten 4.5-minute recordings cost 50 credits, not 45 — each is its own job, so each rounds up. For very short recordings, the rounding is most of the cost.",
  },
  {
    title: "More clips, usually no more cost",
    body: "A job is charged the greater of its source minutes and the total minutes of the clips it returns, so asking for twenty clips instead of five does not change the cost of a standard source unless the clips add up to more than the source. Generate more than you need and choose the best; the only cost is the watching.",
  },
  {
    title: "Nothing expires",
    body: "Credits stay on the account until they are spent, and there is no subscription. A plan that runs ahead of schedule simply leaves a balance for later.",
  },
];

export default function RepurposingCalculatorPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Free tools", path: "/tools" },
            { name: "Video repurposing calculator", path: "/tools/video-repurposing-calculator" },
          ]),
        ])}
      />

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail
          items={[
            { label: "Home", href: "/" },
            { label: "Free tools", href: "/tools" },
            { label: "Video repurposing calculator" },
          ]}
        />
        <div className="mt-8 max-w-[52rem]">
          <Eyebrow>Free tool</Eyebrow>
          <PageTitle
            lead="What will a publishing schedule"
            trail="actually cost?"
            className="mt-5"
          />
          <Standfirst className="mt-6">
            Set how many recordings you run a month, how long they are, and how
            many months you are planning. The calculator works out the credits,
            the cheapest pack combination and the cost per credit and per clip.
          </Standfirst>
        </div>
      </Band>

      {/* ---- Calculator ---- */}
      <Band id="calculator" tone="surface">
        <Head
          kicker="Calculator"
          title="Calculate."
          lede="Everything runs in your browser; nothing is uploaded."
        />
        <div className="mt-10 lg:mt-14">
          <RepurposingCalculator />
        </div>
      </Band>

      {/* ---- The packs ---- */}
      <Band tone="canvas">
        <Head
          kicker="The packs"
          title="What a credit costs."
          lede="Three one-time packs. Every pack includes the complete product."
        />
        <SpecTable
          className="mt-10 max-w-[64rem] lg:mt-14"
          caption={PACK_TABLE.caption}
          columns={PACK_TABLE.columns}
          rows={PACK_TABLE.rows}
        />
        <Note label="A failed job costs nothing" className="mt-10 max-w-[52rem]">
          <p>
            A job that fails, is cancelled, or returns no clips releases the
            whole reservation back to your balance. The estimate above is what
            a successful job uses.
          </p>
        </Note>
      </Band>

      {/* ---- Rules ---- */}
      <Band tone="surface">
        <Head
          kicker="How the maths works"
          title={
            <>
              Four rules
              <br />
              <span className="font-normal text-body">behind the estimate.</span>
            </>
          }
          lede="The same arithmetic the app uses, so the number here matches the number there."
        />
        <ol className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:mt-14 lg:gap-x-12 lg:gap-y-10">
          {RULES.map((rule, index) => (
            <li key={rule.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="text-2xl leading-snug font-semibold tabular-nums text-violet"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold text-ink">{rule.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {rule.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            The estimate is arithmetic.
            <br />
            <span className="font-normal text-white/70">The clips are the real question.</span>
          </>
        }
        body="Run one recording you know well and see how many of the clips you would have chosen. One credit per started minute, and the balance does not expire."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read the cost guide", href: "/blog/ai-video-repurposing-cost-guide" }}
      />
    </>
  );
}
