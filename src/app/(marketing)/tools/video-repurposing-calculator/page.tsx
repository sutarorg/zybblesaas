import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { RepurposingCalculator } from "@/components/pages/RepurposingCalculator";
import { CREDIT_PACKS, pricePerCredit } from "@/content/pricing";
import {
  Callout,
  CardGrid,
  CtaBand,
  DataTable,
  PageHero,
  Section,
  Tile,
} from "@/components/pages/kit";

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
    body: "Ten five-minute recordings cost 50 credits, not 50 exactly — each is its own job, so each rounds up. For very short recordings, the rounding is most of the cost.",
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

      <PageHero
        align="center"
        crumb={[
          { label: "Home", href: "/" },
          { label: "Free tools", href: "/tools" },
          { label: "Video repurposing calculator" },
        ]}
        eyebrow="Free tool"
        title="What will a publishing schedule"
        accent="actually cost?"
        lede="Set how many recordings you run a month, how long they are, and how many months you are planning. The calculator works out the credits, the cheapest pack combination and the cost per credit and per clip."
      />

      <Section id="calculator" title="Calculate." lede="Everything runs in your browser; nothing is uploaded.">
        <RepurposingCalculator />
      </Section>

      <Section
        eyebrow="The packs"
        title="What a credit costs."
        lede="Three one-time packs. Every pack includes the complete product."
      >
        <DataTable caption={PACK_TABLE.caption} columns={PACK_TABLE.columns} rows={PACK_TABLE.rows} />
        <Callout title="A failed job costs nothing" className="mt-6">
          <p>
            A job that fails, is cancelled, or returns no clips releases the
            whole reservation back to your balance. The estimate above is what
            a successful job uses.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="How the maths works"
        title="Four rules"
        accent="behind the estimate."
        lede="The same arithmetic the app uses, so the number here matches the number there."
      >
        <CardGrid columns={2}>
          {RULES.map((rule, index) => (
            <Tile key={rule.title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-white text-base font-semibold tabular-nums text-violet">
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl text-ink">{rule.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-body">{rule.body}</p>
              </div>
            </Tile>
          ))}
        </CardGrid>
      </Section>

      <CtaBand
        eyebrow="Next"
        title="The estimate is arithmetic."
        accent="The clips are the real question."
        body="Run one recording you know well and see how many of the clips you would have chosen. One credit per started minute, and the balance does not expire."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read the cost guide", href: "/blog/ai-video-repurposing-cost-guide" }}
      />
    </>
  );
}
