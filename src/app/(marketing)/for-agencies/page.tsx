import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  Accordion,
  Callout,
  CardGrid,
  CtaBand,
  DataTable,
  DoDont,
  NumberedSteps,
  PageHero,
  RelatedLinks,
  Section,
  SpecList,
  Tile,
} from "@/components/pages/kit";
import { AgencyIllustration } from "@/components/pages/illustrations";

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

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "For agencies" },
        ]}
        eyebrow="For agencies"
        title="The cutting is the bottleneck."
        accent="Not the ideas."
        lede="Client work has a familiar shape: a recording arrives, a deliverable is due, and the hours between are spent watching, cutting, cropping and captioning. Zybble takes that part. It has no team features, no client portal and no scheduler — and this page says exactly what that means for an agency."
        actions={[
          { label: "See what it does not have", href: "#realities" },
          { label: "See the packs", href: "/pricing" },
        ]}
        aside={<AgencyIllustration />}
      />

      <Section
        eyebrow="Workflow"
        title="Five steps,"
        accent="the same for every client."
        lede="A repeatable process is what makes a retainer profitable. The variable part — which moments are good — stays human."
      >
        <NumberedSteps items={WORKFLOW} />
      </Section>

      <Section
        id="realities"
        eyebrow="Straight answers"
        title="What Zybble does not have"
        accent="for teams."
        lede="If you need any of these, another tool is the right choice. If you do not, the absence is the reason the price is simple."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-5">
          <div className="rounded-tile bg-surface p-6 sm:p-8">
            <SpecList items={REALITIES} />
          </div>
          <div className="flex flex-col gap-4">
            <Tile tone="violet">
              <h3 className="text-xl text-ink">Why no seats?</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                Team accounts bring permissions, invitations, shared billing and
                a support surface that a one-person product should not carry. The
                work Zybble does is per recording, and the files leave the tool
                immediately — so the collaboration happens where the files are,
                not inside the tool.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">The practical upside</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                No social credentials are ever stored, so there is nothing to
                leak. No client can post by accident. And a client who leaves
                takes their footage with them, because it was never locked into
                a project.
              </p>
            </Tile>
          </div>
        </div>
      </Section>

      <Section
        eyebrow="Client review"
        title="How to hand clips over"
        accent="without a portal."
        lede="A folder and a naming convention are enough. These are the details that keep it from getting messy."
      >
        <DoDont
          doesTitle="Do"
          dontTitle="Avoid"
          does={[
            "Name files by client, source and date: acme-2026-12-ep12-clip03.mp4.",
            "Send the MP4 and the SRT together; the transcript answers most questions.",
            "Keep a short note of the prompt and settings used for each job.",
            "Hold the rejected clips for a month — clients change their minds.",
            "Use one account per client when billing needs to be separable.",
          ]}
          donts={[
            "Sharing your login. There are no roles, so a shared password is the only way, and it is a bad one.",
            "Sending twenty clips when the deliverable is four. Curate first.",
            "Re-running a job to fix one clip without checking whether the settings changed.",
            "Promising a fixed clip count per recording. The number is a maximum.",
            "Assuming a client's webinar reframes to vertical. Check the layout first.",
          ]}
        />
      </Section>

      <Section
        eyebrow="Cost"
        title="What a client costs you."
        lede="Credits follow the length of the source, so a retainer with stable recording lengths has a stable cost. The table assumes standard sources, whose clips add up to no more than the recording."
      >
        <DataTable caption={CLIENT_COSTS.caption} columns={CLIENT_COSTS.columns} rows={CLIENT_COSTS.rows} />
        <div className="mt-6 grid gap-4 lg:grid-cols-3 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">No renewal</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              A client who pauses for two months costs nothing for those two
              months. There is no subscription to pause or cancel.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">No expiry</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Credits bought for a busy quarter are still there when the next
              one starts, so a pack is never a use-it-or-lose-it decision.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">One receipt per pack</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Each purchase is a separate one-time transaction, which is simpler
              to allocate to a client than a monthly invoice to apportion.
            </p>
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="Fit"
        title="When Zybble is the wrong tool"
        accent="for an agency."
        lede="Three cases where you should keep looking."
      >
        <CardGrid columns={3}>
          <Tile>
            <h3 className="text-xl text-ink">You need approval workflows</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Comments, versions, sign-off and audit trails do not exist here.
              If your process depends on them, the handoff will be the weak
              point.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">You sell posting and scheduling</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Zybble does not publish, queue or connect to accounts. Pair it
              with the scheduler you already use; it will not replace it.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Your sources are not speech-led</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Brand films, product demos and montage edits need an editor. There
              is nothing in them for highlight detection to read.
            </p>
          </Tile>
        </CardGrid>
        <Callout title="Procurement" className="mt-6">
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
        </Callout>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions from agencies.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="Take the cutting"
        accent="out of the retainer."
        body="Start with one client and one recording. If the clips are the ones you would have chosen, the workflow holds for the rest of the roster."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Compare the tools", href: "/compare" }}
      />
    </>
  );
}
