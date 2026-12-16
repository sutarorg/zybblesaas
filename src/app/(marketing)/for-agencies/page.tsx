import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  Band,
  ClosingBand,
  FaqList,
  Head,
  Ledger,
  Marks,
  NextLinks,
  Note,
  PageTitle,
  Sheet,
  SpecTable,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import {
  BottleneckFigure,
  HandoffFigure,
} from "@/components/site/figures-usecases";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "AI Video Repurposing for Agencies",
  description:
    "Create short form video content for multiple clients with AI highlight detection, flexible credit packs and efficient video repurposing workflows.",
  keywords:
    "AI video repurposing for agencies, agency video editing tools, client video clipping, AI content creation",
  path: "/for-agencies",
});

const WORKFLOW = [
  {
    title: "Take the recording in whatever form the client has",
    body: "A webinar export, a podcast video, a livestream replay, a Zoom recording. Zybble accepts MP4, MOV, WebM and MKV up to 5 GB, and only the first three hours of anything longer are processed.",
  },
  {
    title: "Write the prompt with the client, once",
    body: "Two or three lines about what the client's audience cares about and what to skip. Keep it in your project notes and reuse it — consistency across a retainer is worth more than a clever prompt each month.",
  },
  {
    title: "Ask for more clips than the deliverable",
    body: "If the deliverable is four clips, ask for ten. For a standard source the cost does not change unless the clips add up to more than the source, and the extra six are what lets you replace a clip the client rejects without a second job.",
  },
  {
    title: "Review internally, then send a short list",
    body: "Download the keepers and share them the way you already share files. Zybble has no client portal and no review links: the handoff is a folder, which keeps your client out of your account.",
  },
  {
    title: "Keep the originals and the captions",
    body: "The SRT and VTT files matter more than they look. They are the transcript, they make a clip accessible, and they save writing the same summary twice.",
  },
];

const REALITIES = [
  {
    label: "Team seats",
    value: "None. One account, one login.",
  },
  {
    label: "Shared workspaces or client portals",
    value: "None. Handoff is by download.",
  },
  {
    label: "Roles and permissions",
    value: "None.",
  },
  {
    label: "Invoices and purchase orders",
    value: "Receipts for each pack; no monthly invoice because there is no subscription.",
  },
  {
    label: "Credit expiry",
    value: "None. A balance bought for a quiet month is still there next quarter.",
  },
  {
    label: "Publishing or scheduling",
    value: "None. Zybble never touches a client's social accounts.",
  },
];

const HANDOFF_DO = [
  "Name files by client, source and date: acme-2026-12-ep12-clip03.mp4.",
  "Send the MP4 and the SRT together; the transcript answers most questions.",
  "Keep a short note of the prompt and settings used for each job.",
  "Hold the rejected clips for a month — clients change their minds.",
  "Use one account per client when billing needs to be separable.",
];

const HANDOFF_AVOID = [
  "Sharing your login. There are no roles, so a shared password is the only way, and it is a bad one.",
  "Sending twenty clips when the deliverable is four. Curate first.",
  "Re-running a job to fix one clip without checking whether the settings changed.",
  "Promising a fixed clip count per recording. The number is a maximum.",
  "Assuming a client's webinar reframes to vertical. Check the layout first.",
];

const CLIENT_COSTS = {
  caption: "Credits and cost by client volume",
  columns: ["Client volume", "Credits a month", "Cheapest cover", "Cost"],
  rows: [
    ["One 60-minute recording a month", "60", "Starter (100)", "$9"],
    ["Two 60-minute recordings a month", "120", "Starter ×2 (200)", "$18"],
    ["Weekly 60-minute recordings", "About 260", "Creator (250) + Starter (100)", "$28"],
    ["Weekly 2-hour recordings", "About 520", "Studio (600)", "$39"],
  ],
};

const COST_NOTES = [
  {
    title: "No renewal",
    body: "A client who pauses for two months costs nothing for those two months. There is no subscription to pause or cancel.",
  },
  {
    title: "No expiry",
    body: "Credits bought for a busy quarter are still there when the next one starts, so a pack is never a use-it-or-lose-it decision.",
  },
  {
    title: "One receipt per pack",
    body: "Each purchase is a separate one-time transaction, which is simpler to allocate to a client than a monthly invoice to apportion.",
  },
];

const WRONG_TOOL = [
  {
    title: "You need approval workflows",
    body: "Comments, versions, sign-off and audit trails do not exist here. If your process depends on them, the handoff will be the weak point.",
  },
  {
    title: "You sell posting and scheduling",
    body: "Zybble does not publish, queue or connect to accounts. Pair it with the scheduler you already use; it will not replace it.",
  },
  {
    title: "Your sources are not speech-led",
    body: "Brand films, product demos and montage edits need an editor. There is nothing in them for highlight detection to read.",
  },
];

const FAQ = [
  {
    question: "How do we handle several clients with no team seats?",
    answer:
      "Two ways, both workable. Use one account you control and keep a clear naming convention for jobs and downloads; or use one account per client, which keeps credits, history and receipts separate. The second is cleaner for billing and for clients who want their own login later.",
  },
  {
    question: "Can a client review clips inside Zybble?",
    answer:
      "No. There is no review link or comment feature. Download the clips and send them through whatever channel you already use for client review. The upside is that no client ever needs access to your account.",
  },
  {
    question: "What do we tell a client who asks for posting and scheduling?",
    answer:
      "That Zybble stops at the download. It is a deliberate choice: the tool never holds social credentials, so a compromised account cannot post on a client's behalf. Scheduling stays with whatever you already use.",
  },
  {
    question: "Is the cost predictable for a retainer?",
    answer:
      "Yes, as long as the source lengths are. Credits are one per started minute of source, and a job is charged the greater of its source minutes and the total minutes of its clips, so a client who sends four one-hour standard recordings a month costs about 240 credits whatever the number of clips. Unused credits carry over, so a light month is not a wasted one.",
  },
  {
    question: "What about rights and client footage?",
    answer:
      "You and the client are responsible for having the right to use the recording. Zybble processes what you upload and does not verify ownership; a public link is not permission.",
  },
];

const RELATED = [
  {
    label: "Webinar to clips",
    href: "/webinar-to-clips",
    description: "The most common agency source, and the frame decisions it needs.",
  },
  {
    label: "Compare tools",
    href: "/compare",
    description: "How Zybble differs from the subscription tools, in plain numbers.",
  },
  {
    label: "Contact",
    href: "/contact",
    description: "Procurement questions, security reviews and volume enquiries.",
  },
];

export default function ForAgenciesPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "For agencies", path: "/for-agencies" },
          ]),
        ])}
      />

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "For agencies" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>For agencies</Eyebrow>
            <PageTitle
              lead="The cutting is the bottleneck."
              trail="Not the ideas."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              Client work has a familiar shape: a recording arrives, a
              deliverable is due, and the hours between are spent watching,
              cutting, cropping and captioning. Zybble takes that part. It has
              no team features, no client portal and no scheduler — and this
              page says exactly what that means for an agency.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="#realities" size="lg" withArrow>
                See what it does not have
              </ButtonLink>
              <ButtonLink href="/pricing" variant="secondary" size="lg">
                See the packs
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <BottleneckFigure />
          </div>
        </div>
      </Band>

      {/* ---- Workflow ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Workflow</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              Five steps, the same for every client.
            </h2>
            <p className="text-copy mt-4 text-body">
              A repeatable process is what makes a retainer profitable. The
              variable part — which moments are good — stays human.
            </p>
          </div>
          <Steps
            items={WORKFLOW.map((item) => (
              <>
                <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {item.body}
                </p>
              </>
            ))}
          />
        </div>
      </Band>

      {/* ---- Straight answers ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              id="realities"
              kicker="Straight answers"
              title="What Zybble does not have for teams."
              lede="If you need any of these, another tool is the right choice. If you do not, the absence is the reason the price is simple."
            />
            <Ledger className="mt-10" rows={REALITIES} />
          </div>
          <div className="flex flex-col gap-6 lg:pt-24">
            <Sheet tone="tint">
              <h3 className="text-xl font-semibold text-ink">Why no seats?</h3>
              <p className="mt-2 text-base leading-relaxed text-body">
                Team accounts bring permissions, invitations, shared billing
                and a support surface that a one-person product should not
                carry. The work Zybble does is per recording, and the files
                leave the tool immediately — so the collaboration happens where
                the files are, not inside the tool.
              </p>
            </Sheet>
            <Sheet tone="surface">
              <h3 className="text-xl font-semibold text-ink">
                The practical upside
              </h3>
              <p className="mt-2 text-base leading-relaxed text-body">
                No social credentials are ever stored, so there is nothing to
                leak. No client can post by accident. And a client who leaves
                takes their footage with them, because it was never locked
                into a project.
              </p>
            </Sheet>
          </div>
        </div>
      </Band>

      {/* ---- Client review ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="Client review"
              title="How to hand clips over without a portal."
              lede="A folder and a naming convention are enough. These are the details that keep it from getting messy."
            />
            <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:gap-12">
              <section aria-labelledby="handoff-do">
                <h3 id="handoff-do" className="text-xl font-semibold text-ink">
                  Do
                </h3>
                <Marks items={HANDOFF_DO} className="mt-4" />
              </section>
              <section aria-labelledby="handoff-avoid">
                <h3 id="handoff-avoid" className="text-xl font-semibold text-ink">
                  Avoid
                </h3>
                <Marks items={HANDOFF_AVOID} tone="cross" className="mt-4" />
              </section>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:sticky lg:top-28 lg:mt-24 lg:max-w-none">
            <HandoffFigure />
          </div>
        </div>
      </Band>

      {/* ---- Cost ---- */}
      <Band tone="canvas">
        <Head
          kicker="Cost"
          title="What a client costs you."
          lede="Credits follow the length of the source, so a retainer with stable recording lengths has a stable cost. The table assumes standard sources, whose clips add up to no more than the recording."
        />
        <SpecTable
          className="mt-10 max-w-[64rem] lg:mt-14"
          caption={CLIENT_COSTS.caption}
          columns={CLIENT_COSTS.columns}
          rows={CLIENT_COSTS.rows}
        />
        <ul className="mt-12 grid gap-8 border-t border-line pt-8 lg:grid-cols-3 lg:gap-12">
          {COST_NOTES.map((item) => (
            <li key={item.title}>
              <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">{item.body}</p>
            </li>
          ))}
        </ul>
      </Band>

      {/* ---- Fit ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="Fit"
              title="When Zybble is the wrong tool for an agency."
              lede="Three cases where you should keep looking."
            />
            <ul className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-3 lg:gap-10">
              {WRONG_TOOL.map((item) => (
                <li key={item.title}>
                  <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-body">
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <Note label="Procurement" className="lg:mt-24">
            <p>
              Security questionnaires and vendor reviews are normal. The{" "}
              <Link href="/privacy" className="zy-link">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="zy-link">
                Terms
              </Link>{" "}
              are the starting point, and the{" "}
              <Link href="/contact" className="zy-link">
                contact page
              </Link>{" "}
              is where to ask for anything they do not cover.
            </p>
          </Note>
        </div>
      </Band>

      <Band tone="canvas">
        <FaqList
          id="faq"
          title="Questions from agencies."
          items={FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <Band tone="canvas" pad="tight">
        <NextLinks links={RELATED} />
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            Take the cutting
            <br />
            <span className="font-normal text-white/70">out of the retainer.</span>
          </>
        }
        body="Start with one client and one recording. If the clips are the ones you would have chosen, the workflow holds for the rest of the roster."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Compare the tools", href: "/compare" }}
      />
    </>
  );
}
