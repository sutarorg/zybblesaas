import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Why Zybble exists, what it is deliberately not, and the principles behind how it is priced and built.",
  path: "/about",
});

const PRINCIPLES = [
  {
    title: "Do one job properly",
    body: "Zybble turns long recordings into short clips. It does not schedule posts, manage your accounts or try to be a timeline editor. A tool that does one job well is easier to trust than one that does nine jobs adequately.",
  },
  {
    title: "Price without games",
    body: "One-time credit packs, the same features in every pack, and the cost of a job shown before it runs. No renewal you forget about, no tier that quietly withholds captions, no countdown timer pretending the price is about to change.",
  },
  {
    title: "Say what it can and cannot do",
    body: "Where a capability is supported, we say so plainly. Where it is partial, we say that too. Overstating what AI does is the fastest way to lose someone on their second upload.",
  },
  {
    title: "Your footage is yours",
    body: "Your uploads produce your clips. They are not sold, and they are not used to train models that serve other customers. You can delete a project and its files from your account.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="A narrow tool for a specific problem."
        lede="Anyone who records long-form video has the same backlog: hours of good material, and no realistic amount of time to cut it down. Zybble exists to close that gap without turning into another platform to manage."
      />

      <section className="section-y">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <div className="zy-prose max-w-[62ch]">
              <h2 className="!mt-0">Why Zybble exists</h2>
              <p>
                Long-form video is where the substance is. A good interview runs
                an hour; a good episode might run two. The parts that travel —
                the answer that lands, the story that gets retold, the moment
                someone says the quiet thing out loud — are buried inside it.
              </p>
              <p>
                Finding those moments by hand is the real work. It means
                watching the whole thing again, marking timestamps, cutting,
                reframing to vertical, captioning, exporting, repeating. For
                most people recording weekly, that is the step that quietly
                doesn&apos;t happen.
              </p>
              <p>
                Zybble automates the search and the cut, and leaves the judgment
                to you. It proposes; you decide what is worth posting. That
                division is intentional — the tool is good at listening to two
                hours of audio without getting bored, and you are good at
                knowing what your audience will actually watch.
              </p>

              <h2>What Zybble is not</h2>
              <p>
                It is not a scheduler and it does not connect to your social
                accounts. It will not write your captions from nothing, and it
                is not a replacement for an editor on work that needs one. It
                produces clip files, and what happens to them afterwards is
                entirely up to you.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {PRINCIPLES.map((principle) => (
                <div
                  key={principle.title}
                  className="rounded-card border border-line bg-surface p-6"
                >
                  <h3 className="text-lg font-semibold text-ink">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-body">
                    {principle.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="section-y pt-0">
        <Container>
          <div className="rounded-panel border border-line bg-surface p-6 text-center sm:p-10">
            <SectionHeading
              eyebrow="Get in touch"
              lead="Questions are welcome."
              trail="So is criticism."
            />
            <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-body">
              If something on this site is unclear, or Zybble didn&apos;t do
              what you expected, tell us. That feedback is how the product and
              these pages get better.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <ButtonLink href="/contact" size="lg" withArrow>
                Contact us
              </ButtonLink>
              <ButtonLink href="/help-center" variant="secondary" size="lg">
                Visit the Help Center
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <FinalCta
        headingLead="See whether"
        headingTrail="it earns its place."
        body="One pack, one recording. That is enough to tell whether Zybble is useful to you."
      />
    </>
  );
}
