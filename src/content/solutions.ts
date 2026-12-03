import type { FaqItem } from "./faq";

/**
 * Supporting content for the solution landing pages.
 *
 * Each page has its own composition in `app/<route>/page.tsx` — these are the
 * repeated parts (FAQs, related links, metadata) that benefit from living in
 * one place. The page bodies are deliberately NOT generated from a shared
 * template: seven pages stamped from one layout with swapped nouns is exactly
 * the pattern Google describes as scaled content abuse.
 */

export type SolutionMeta = {
  slug: string;
  /** Visible breadcrumb label. */
  crumb: string;
  title: string;
  description: string;
  /** The single search intent this page owns. See docs/KEYWORD_TO_URL_MAP.md. */
  primaryTopic: string;
};

export const SOLUTIONS: Record<string, SolutionMeta> = {
  "ai-video-repurposing": {
    slug: "ai-video-repurposing",
    crumb: "AI video repurposing",
    title: "AI video repurposing software",
    description:
      "Turn one long recording into several short clips with AI. How Zybble's repurposing workflow works, what it produces, and what one-time credit packs cost.",
    primaryTopic: "AI video repurposing software (category overview)",
  },
  "ai-clip-generator": {
    slug: "ai-clip-generator",
    crumb: "AI clip generator",
    title: "AI clip generator",
    description:
      "How automatic clip selection works: transcription, moment scoring, cutting and captioning. What the generation settings control and what they cannot.",
    primaryTopic: "AI clip generator (how automatic selection works)",
  },
  "long-video-to-shorts": {
    slug: "long-video-to-shorts",
    crumb: "Long video to Shorts",
    title: "Long video to Shorts",
    description:
      "Turn a long horizontal video into multiple vertical shorts. Aspect ratios, platform specifications, and what changes between the source and the clip.",
    primaryTopic: "Long video to short vertical video (format conversion)",
  },
  "podcast-clip-maker": {
    slug: "podcast-clip-maker",
    crumb: "Podcast clip maker",
    title: "AI podcast clip maker",
    description:
      "Cut podcast and interview episodes into short clips with captions. Built for speech-led, multi-speaker recordings — and honest about what it needs from your audio.",
    primaryTopic: "AI podcast clip maker (podcasters and interview shows)",
  },
  "webinar-to-clips": {
    slug: "webinar-to-clips",
    crumb: "Webinar to clips",
    title: "Turn webinars into short clips",
    description:
      "Get more out of a webinar recording than one gated replay. Practical workflows for demand generation, sales enablement and post-event follow-up.",
    primaryTopic: "Webinar to short clips (B2B marketing use case)",
  },
  "for-content-creators": {
    slug: "for-content-creators",
    crumb: "For creators",
    title: "Zybble for content creators",
    description:
      "For creators and YouTubers who already record long-form and cannot find the hours to cut it down. What the workflow looks like week to week, and what it costs.",
    primaryTopic: "Video repurposing for individual creators and YouTubers",
  },
  "for-agencies": {
    slug: "for-agencies",
    crumb: "For agencies",
    title: "Zybble for agencies and content teams",
    description:
      "Clip production across a client roster without a per-seat subscription. How one-time credits fit agency billing, and where Zybble stops.",
    primaryTopic: "Video repurposing for agencies and content production teams",
  },
};

/* ==========================================================================
   Page-specific FAQs.
   Written for the question the searcher on THAT page is actually asking.
   No question appears on two pages — duplicate FAQs are a cannibalisation
   and a thin-content risk.
   ========================================================================== */

export const SOLUTION_FAQS: Record<string, FaqItem[]> = {
  "ai-video-repurposing": [
    {
      id: "what-is-repurposing",
      question: "What does video repurposing actually mean?",
      answer:
        "Taking one piece of content you already made and getting more than one use out of it. In practice it usually means cutting a long recording into short clips, but it also covers pulling quotes, stills and audiograms out of the same source. Zybble handles the clipping part.",
    },
    {
      id: "vs-manual",
      question: "How is this different from cutting clips myself?",
      answer:
        "The difference is the search, not the cut. Finding the four or five moments worth posting in a ninety-minute recording means watching it again with a notepad. Zybble transcribes the audio, scores the recording for sections that stand on their own, and gives you candidates to accept or discard. The judgment stays with you; the scrubbing does not.",
    },
    {
      id: "what-formats",
      question: "What goes in, and what comes out?",
      answer:
        "In: a long speech-led video file. Out: short vertical clips as MP4, with captions generated from the audio, plus SRT and VTT caption files where the clip supports them. Zybble does not post anything for you — the files are yours to upload wherever you want.",
    },
    {
      id: "pricing-model",
      question: "Why credit packs instead of a subscription?",
      answer:
        "Because repurposing is lumpy. Most people record in bursts, take a month off, then come back. A subscription charges the quiet months at the same rate as the busy ones. Credits sit on your account until you use them, and nothing renews.",
    },
  ],
  "ai-clip-generator": [
    {
      id: "how-selection-works",
      question: "How does it decide which moments to clip?",
      answer:
        "It transcribes the audio, then scores sections of the transcript for whether they hold together without the surrounding context — a complete thought, a clear question and answer, a story with a beginning and an end. Sections that score well become candidate clips. It is a judgment made by a model, and it will not always agree with yours.",
    },
    {
      id: "control-over-output",
      question: "How much control do I have over what it generates?",
      answer:
        "You choose how many clips to generate and the supported aspect ratio before the job runs, and you adjust the supported caption options afterwards. What you cannot do is hand-pick timestamps — if you already know exactly which thirty seconds you want, a normal editor is the faster tool.",
    },
    {
      id: "clip-length",
      question: "How long are the generated clips?",
      answer:
        "Clip length follows the moment rather than a fixed target. A complete exchange that runs ninety seconds is not padded down to thirty, and a punchy fifteen-second answer is not stretched. You will get a mix, which is usually what you want for short-form anyway.",
    },
    {
      id: "when-it-struggles",
      question: "When does automatic clip selection do badly?",
      answer:
        "Three cases, consistently. Heavy crosstalk, because the transcript degrades. Content where the payoff depends on something said twenty minutes earlier, because the clip cannot carry that context. And recordings with little speech, because there is nothing for the model to read.",
    },
  ],
  "long-video-to-shorts": [
    {
      id: "how-many-shorts",
      question: "How many shorts can I get from one long video?",
      answer:
        "It depends entirely on the recording. A dense hour-long interview contains far more usable moments than a scripted twenty-minute monologue. Zybble does not promise a number, because any number it promised would be wrong for most videos. You choose how many to generate and keep what is worth posting.",
    },
    {
      id: "horizontal-to-vertical",
      question: "What happens to a 16:9 video when it becomes 9:16?",
      answer:
        "Roughly two thirds of the frame width is discarded, so something has to decide what stays. Zybble reframes around the speaker so the person talking stays in shot. Footage where the important thing is at the edge of frame — a whiteboard, a shared screen, a wide two-shot — survives this conversion least well.",
    },
    {
      id: "quality-loss",
      question: "Will the shorts look worse than the original?",
      answer:
        "Cropping to vertical uses a slice of the original frame, so the effective resolution of that slice is lower than the full frame. Starting from a 1080p or higher source gives the crop more pixels to work with. Captions are rendered at export rather than upscaled from the source.",
    },
    {
      id: "which-platform",
      question: "Do I need different versions for Shorts, Reels and TikTok?",
      answer:
        "Usually not. All three accept 9:16 vertical video at 1080 × 1920, so one export generally covers them. Where they differ is maximum length and how each platform treats the safe area around captions — see the specification table above for the current published limits.",
    },
  ],
  "podcast-clip-maker": [
    {
      id: "audio-only",
      question: "Can I use this if my podcast is audio only?",
      answer:
        "Not usefully. Zybble cuts video, so it needs video frames to reframe and caption. If you record video alongside the audio — even a simple two-camera or screen-capture setup — that is what you upload. Audio-only shows need an audiogram tool instead.",
    },
    {
      id: "multi-speaker",
      question: "How does it handle two or three people talking?",
      answer:
        "Reframing follows the active speaker, so the shot moves with whoever is talking. Where speakers talk over each other the transcript gets noisier and clip boundaries get less clean, which is the main practical argument for separate microphones and a little self-discipline about interrupting.",
    },
    {
      id: "episode-length",
      question: "Is there a limit on episode length?",
      answer:
        "The upload screen states the file size and duration limits that apply to your account at the time you upload. They are shown there rather than quoted here so that the number you read is always the current one.",
    },
    {
      id: "guest-permission",
      question: "Do I need permission from guests to post clips?",
      answer:
        "That depends on your release agreement with them, not on Zybble. Most shows cover clip usage in the guest release. If yours does not, sort that out before you publish clips of someone — it is a much smaller conversation beforehand than afterwards.",
    },
  ],
  "webinar-to-clips": [
    {
      id: "webinar-vs-podcast",
      question: "Is a webinar recording different from a podcast for this?",
      answer:
        "Yes, in one way that matters: webinars usually include a shared screen. Reframing a slide deck to vertical rarely works — the text becomes unreadable. The parts that clip well are the talking-head sections, the Q&A and the moments where the presenter turns away from the deck.",
    },
    {
      id: "gated-content",
      question: "Does clipping a gated webinar undermine the gate?",
      answer:
        "Only if you publish the substance. The usual approach is to clip the hooks — the question that sets up the answer, the counterintuitive claim, the two-minute framework — and leave the detailed walkthrough behind the form. Clips create the demand; the replay satisfies it.",
    },
    {
      id: "sales-enablement",
      question: "Can sales reuse the clips?",
      answer:
        "That is often where they earn the most. A ninety-second clip of your own expert answering the exact objection a prospect just raised is more credible than a slide, and it is reusable across every deal where that objection comes up. Clips download as MP4 files, so they attach to an email or drop into a CRM like any other file.",
    },
    {
      id: "how-soon",
      question: "How soon after the event should we clip it?",
      answer:
        "While the registration list is still warm. The practical pattern is: send the replay within a day, publish the first two clips that week, and keep three or four in reserve to post over the following fortnight. One recording then produces a month of posts instead of a single email.",
    },
  ],
  "for-content-creators": [
    {
      id: "time-saved",
      question: "How much time does this actually save?",
      answer:
        "The honest answer is that it depends on how you work now, and we are not going to invent a number. What it removes is specific: re-watching your own recording to find moments, setting in and out points, reframing to vertical and typing captions. What it does not remove is reviewing the output and deciding what to post, which is the part worth your attention anyway.",
    },
    {
      id: "sound-like-me",
      question: "Will the clips sound like me or like AI?",
      answer:
        "They are cuts of your own footage. Nothing is rewritten, revoiced or generated — the words in the clip are the words you said, and the captions are a transcript of them. The only editorial decision the model makes is where to start and stop.",
    },
    {
      id: "small-channel",
      question: "Is this worth it if my channel is small?",
      answer:
        "Possibly not yet, and it is worth saying so. If you publish one video a month, the manual version of this is an afternoon and the $9 pack is the right way to test whether the output is usable. If you publish weekly and the clips never get made because the week runs out, that is the case where it pays.",
    },
    {
      id: "no-free-tier",
      question: "Why is there no free tier?",
      answer:
        "Processing video costs real compute the moment a job runs, and a free tier is usually funded by making the paid tiers more expensive or by watermarking output. The smallest pack is $9 and includes everything. That is the cheapest honest way to let you test it on a real recording.",
    },
  ],
  "for-agencies": [
    {
      id: "multi-client",
      question: "Can we run several clients through one account?",
      answer:
        "Projects are separate within an account today, which is enough for a small roster. There are no per-client workspaces, no seat-based permissions and no client-facing logins yet. If your workflow depends on formal client separation, that is a reason to wait.",
    },
    {
      id: "billing",
      question: "How do credits work for client billing?",
      answer:
        "Credits are bought once and drawn down per job, and the cost of a job is shown before it runs — so you can record the credit cost against a client before you commit to it. There is no monthly seat charge to allocate across clients and no renewal to true up at the end of a quarter.",
    },
    {
      id: "white-label",
      question: "Is there white-labelling or an API?",
      answer:
        "No to both, today. Clips export as plain MP4 files with no Zybble branding on them, which covers most agency deliverables, but there is no white-labelled client portal and no public API to automate against. If automation is a requirement, a tool with a documented API is the better fit right now.",
    },
    {
      id: "volume",
      question: "What happens when we need a lot of credits?",
      answer:
        "You buy another pack. There is no volume contract, no minimum commitment and no sales call — which is either the attraction or the drawback depending on whether you wanted a negotiated rate.",
    },
  ],
};

/* ==========================================================================
   Internal linking.
   Each page points at the three or four most relevant neighbours rather than
   a site-wide link dump.
   ========================================================================== */

export type RelatedLink = {
  label: string;
  href: string;
  description: string;
};

export const SOLUTION_RELATED: Record<string, RelatedLink[]> = {
  "ai-video-repurposing": [
    {
      label: "AI clip generator",
      href: "/ai-clip-generator",
      description: "How automatic clip selection decides what to cut.",
    },
    {
      label: "Long video to Shorts",
      href: "/long-video-to-shorts",
      description: "What changes when a 16:9 recording becomes 9:16.",
    },
    {
      label: "AI video repurposing cost guide",
      href: "/blog/ai-video-repurposing-cost-guide",
      description: "What the category charges, and how the models differ.",
    },
    {
      label: "Compare Zybble with other clippers",
      href: "/compare",
      description: "Published pricing and capabilities, verified and dated.",
    },
    {
      label: "Repurposing calculator",
      href: "/tools/video-repurposing-calculator",
      description: "Estimate clip output and time from your own numbers.",
    },
    {
      label: "Pricing",
      href: "/pricing",
      description: "Three one-time packs. Every feature in all of them.",
    },
  ],
  "ai-clip-generator": [
    {
      label: "How AI video clipping works",
      href: "/blog/how-ai-video-clipping-works",
      description: "The pipeline in detail, from transcript to export.",
    },
    {
      label: "AI video repurposing",
      href: "/ai-video-repurposing",
      description: "The wider workflow this sits inside.",
    },
    {
      label: "Examples",
      href: "/examples",
      description: "Real clips you can play in full.",
    },
    {
      label: "Clip duration calculator",
      href: "/tools/clip-duration-calculator",
      description: "Check a cut against each platform's published limits.",
    },
    {
      label: "Podcast clip maker",
      href: "/podcast-clip-maker",
      description: "The same engine, applied to interview footage.",
    },
    {
      label: "How it works",
      href: "/how-it-works",
      description: "Upload, generate, download — step by step.",
    },
  ],
  "long-video-to-shorts": [
    {
      label: "Aspect ratio calculator",
      href: "/tools/video-aspect-ratio-calculator",
      description: "Convert dimensions between 9:16, 1:1, 4:5 and 16:9.",
    },
    {
      label: "How to turn long videos into short clips",
      href: "/blog/how-to-turn-long-videos-into-short-clips",
      description: "A practical walkthrough, tool-agnostic.",
    },
    {
      label: "How to repurpose YouTube videos",
      href: "/blog/how-to-repurpose-youtube-videos",
      description: "Working from a back catalogue you already published.",
    },
    {
      label: "AI clip generator",
      href: "/ai-clip-generator",
      description: "What decides where each short starts and ends.",
    },
    {
      label: "Examples",
      href: "/examples",
      description: "Vertical clips with verified durations.",
    },
    {
      label: "Pricing",
      href: "/pricing",
      description: "One-time credit packs from $9.",
    },
  ],
  "podcast-clip-maker": [
    {
      label: "How to make podcast clips",
      href: "/blog/how-to-make-podcast-clips",
      description: "Choosing moments that work without the episode around them.",
    },
    {
      label: "Multiple clips from one podcast",
      href: "/blog/multiple-clips-from-one-podcast",
      description: "Getting a week of posts out of a single recording.",
    },
    {
      label: "Convert interviews into short videos",
      href: "/blog/convert-interviews-into-short-videos",
      description: "What two-speaker footage needs that monologue does not.",
    },
    {
      label: "For content creators",
      href: "/for-content-creators",
      description: "The weekly rhythm this fits into.",
    },
    {
      label: "Examples",
      href: "/examples",
      description: "Podcast and interview clips you can play.",
    },
    {
      label: "Pricing",
      href: "/pricing",
      description: "Buy credits once; nothing renews.",
    },
  ],
  "webinar-to-clips": [
    {
      label: "How to repurpose webinars",
      href: "/blog/how-to-repurpose-webinars",
      description: "A full post-event plan, not just clipping.",
    },
    {
      label: "For agencies",
      href: "/for-agencies",
      description: "Running this across a client roster.",
    },
    {
      label: "Repurposing calculator",
      href: "/tools/video-repurposing-calculator",
      description: "Estimate output from your event calendar.",
    },
    {
      label: "Add captions to short videos",
      href: "/blog/how-to-add-captions-to-short-videos",
      description: "Why muted autoplay makes captions non-optional.",
    },
    {
      label: "AI video repurposing",
      href: "/ai-video-repurposing",
      description: "The product overview.",
    },
    {
      label: "Pricing",
      href: "/pricing",
      description: "No seats, no subscription.",
    },
  ],
  "for-content-creators": [
    {
      label: "Podcast clip maker",
      href: "/podcast-clip-maker",
      description: "If your long-form is an interview show.",
    },
    {
      label: "Long video to Shorts",
      href: "/long-video-to-shorts",
      description: "The format conversion, explained.",
    },
    {
      label: "How to repurpose YouTube videos",
      href: "/blog/how-to-repurpose-youtube-videos",
      description: "Working through a back catalogue.",
    },
    {
      label: "Best AI video repurposing tools",
      href: "/blog/best-ai-video-repurposing-tools",
      description: "An honest look at the category, Zybble included.",
    },
    {
      label: "Repurposing calculator",
      href: "/tools/video-repurposing-calculator",
      description: "Estimate what your publishing rhythm needs.",
    },
    {
      label: "Pricing",
      href: "/pricing",
      description: "Start with the $9 pack and a real recording.",
    },
  ],
  "for-agencies": [
    {
      label: "Webinar to clips",
      href: "/webinar-to-clips",
      description: "The most common agency source material.",
    },
    {
      label: "Compare clipping tools",
      href: "/compare",
      description: "Pricing and capabilities across the category.",
    },
    {
      label: "AI video repurposing cost guide",
      href: "/blog/ai-video-repurposing-cost-guide",
      description: "Modelling cost per client, per month.",
    },
    {
      label: "Repurposing calculator",
      href: "/tools/video-repurposing-calculator",
      description: "Estimate volume across a roster.",
    },
    {
      label: "AI video repurposing",
      href: "/ai-video-repurposing",
      description: "What the product does end to end.",
    },
    {
      label: "Contact",
      href: "/contact",
      description: "Ask about anything not covered here.",
    },
  ],
};

/**
 * Routes that are specified but deliberately NOT built.
 *
 * /youtube-to-shorts was requested on the condition that the application
 * actually supports a YouTube URL workflow and that provider restrictions had
 * been verified. Neither holds:
 *
 *   1. Zybble has no ingestion pipeline yet — every processing capability in
 *      CAPABILITIES (content/site.ts) is still `implemented: false`. A landing
 *      page advertising "paste a YouTube link" would describe a workflow that
 *      does not exist.
 *   2. YouTube's Terms of Service prohibit downloading or otherwise accessing
 *      content except through means YouTube explicitly permits. Building a page
 *      that markets pulling videos out of YouTube, before a permitted route is
 *      confirmed, invites a takedown and misleads the visitor.
 *
 * Build it when both conditions change. Nothing on the site links to it today.
 */
export const DEFERRED_ROUTES = [
  {
    path: "/youtube-to-shorts",
    reason:
      "Requires a YouTube URL ingestion workflow that is not implemented, and verification that the ingestion route complies with YouTube's Terms of Service.",
    unblockedWhen:
      "CAPABILITIES ingestion flags are true AND a permitted YouTube access route is documented and approved.",
  },
];
