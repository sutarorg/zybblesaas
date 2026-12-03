import type { Article } from "./types";

export const howAiVideoClippingWorks: Article = {
  slug: "how-ai-video-clipping-works",
  title: "How AI Video Clipping Works",
  description:
    "What actually happens between uploading a long video and getting short clips back: transcription, scoring, cut placement, reframing and captioning.",
  category: "Explainer",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 9,
  takeaways: [
    "Almost everything happens on the transcript, not the video — which is why audio quality dominates results.",
    "Clip selection is a scoring problem: which passages make sense without their surroundings.",
    "Reframing is a separate stage and uses the picture; it can fail on footage that scored well.",
    "Knowing the pipeline explains the failure modes, and most of them are fixable at the recording stage.",
  ],
  body: [
    {
      t: "p",
      text: "'AI clipping' describes a pipeline, not a single model, and the pipeline is less mysterious than the marketing around it suggests. Five stages run in order, each one feeding the next. Understanding the order explains almost every surprising result you will get, good and bad.",
    },
    {
      t: "h2",
      id: "stage-one",
      text: "Stage one: transcription",
    },
    {
      t: "p",
      text: "The audio track is separated from the video and converted into timed text — not just the words, but a timestamp for each one. This timing is what makes everything downstream possible: it is how a passage of text maps back to a region of video.",
    },
    {
      t: "p",
      text: "This stage sets the ceiling for everything else. If the transcript is wrong, the selection is made on wrong information, the cut points land in the wrong places and the captions are wrong too. It is the reason a clipper responds far more to microphone quality than to camera quality, which surprises people who expect a video tool to care about video.",
    },
    {
      t: "callout",
      title: "Why this matters practically",
      text: "A conversation recorded on two close microphones with people taking turns will out-clip the same conversation recorded on one room mic, every time — regardless of resolution. If you are going to change one thing about how you record, change the audio.",
    },
    {
      t: "h2",
      id: "stage-two",
      text: "Stage two: scoring the transcript",
    },
    {
      t: "p",
      text: "This is the stage people mean when they say 'AI finds the best moments', and the framing is slightly misleading. The system is not identifying quality in any deep sense. It is scoring passages against a narrower question: does this make sense on its own?",
    },
    {
      t: "p",
      text: "That question is answerable from text. A passage that introduces its own subject, develops it and concludes scores well. A passage that opens with 'and that is exactly why we stopped doing it' scores badly, because the referent is outside the window.",
    },
    {
      t: "ul",
      items: [
        "Self-containment — does the passage depend on anything outside itself?",
        "Structure — is there a recognisable shape, such as a question and an answer?",
        "Boundaries — does it start and end near a natural pause or speaker change?",
        "Density — is something specific said, or is it connective tissue?",
      ],
    },
    {
      t: "p",
      text: "The output is a ranked list of candidate regions, with timestamps. Nothing has been cut yet.",
    },
    { t: "product", preview: "generation-settings", caption: "Choosing how far down the ranked list to go" },
    {
      t: "h2",
      id: "stage-three",
      text: "Stage three: placing the cuts",
    },
    {
      t: "p",
      text: "Each candidate region becomes a clip with a definite start and end. The naive approach is to cut exactly at the scored boundaries; the better approach is to snap outward to the nearest natural boundary, so the clip opens at the start of a sentence and ends after one.",
    },
    {
      t: "p",
      text: "This is also where the ranked list gets truncated to however many clips you asked for. It is worth understanding the consequence: asking for twelve clips instead of four does not find better moments, it goes further down a list that was already sorted. The twelfth clip is, by construction, the twelfth best.",
    },
    {
      t: "h2",
      id: "stage-four",
      text: "Stage four: reframing",
    },
    {
      t: "p",
      text: "The first stage that actually looks at the picture. A 16:9 frame cropped to 9:16 discards roughly two thirds of its width, so the system has to decide which third survives — usually by detecting faces and tracking whoever is currently speaking.",
    },
    {
      t: "p",
      text: "Because this runs after selection, it can fail on a passage that scored perfectly. A brilliant exchange recorded as a wide two-shot with the speakers at opposite edges is a strong candidate at stage two and a difficult crop at stage four. The two stages are not aware of each other.",
    },
    {
      t: "table",
      caption: "How reframing handles different source footage",
      columns: ["Source footage", "What reframing does", "Result"],
      rows: [
        ["Single speaker, centred", "Crops around the face", "Reliable"],
        ["Two speakers, clean turns", "Follows the active speaker", "Good, if turns are long enough"],
        ["Rapid back-and-forth", "Switches frequently", "Can feel jumpy; a split frame is better"],
        ["Shared screen", "Nothing useful — no face to track", "Usually unusable vertically"],
        ["Wide stage shot", "Crops to one person", "Loses the context that made it work"],
      ],
    },
    {
      t: "h2",
      id: "stage-five",
      text: "Stage five: captioning and export",
    },
    {
      t: "p",
      text: "Captions are generated from the transcript produced in stage one — the same text the selection was made on — so the words on screen match the words that were scored. They are styled, positioned, and rendered into the clip or written out as a sidecar file. Then the clip is encoded at the target resolution.",
    },
    {
      t: "p",
      text: "This is why caption errors and selection errors tend to appear together. Both inherit from the same transcript, so a passage with degraded audio often produces both a questionable cut and a wrong caption.",
    },
    {
      t: "h2",
      id: "what-it-cannot-do",
      text: "What the pipeline structurally cannot do",
    },
    {
      t: "p",
      text: "Knowing the stages makes the limitations predictable rather than mysterious. None of these are bugs; they follow from the design.",
    },
    {
      t: "steps",
      items: [
        {
          title: "It cannot know your audience",
          body: "Scoring measures whether a passage is self-contained, not whether the people who follow you will care. Only you know the second thing.",
        },
        {
          title: "It cannot read a look",
          body: "Selection happens on text. A moment that lands because of an expression, a pause or a glance is invisible to it.",
        },
        {
          title: "It cannot recover context it does not have",
          body: "A payoff set up twenty minutes earlier will always score badly, correctly — the clip genuinely would not make sense.",
        },
        {
          title: "It cannot fix the audio it was given",
          body: "Every stage inherits the transcript. Crosstalk and background music degrade the entire pipeline, not just the captions.",
        },
      ],
    },
    {
      t: "h2",
      id: "virality-scores",
      text: "A note on virality scores",
    },
    {
      t: "p",
      text: "Several tools attach a predicted performance score to each clip. These are worth treating with scepticism — not because they are dishonest, but because predicting the performance of a specific clip on a specific account with a specific audience from the content alone is a genuinely hard problem, and the signals available at stage two are mostly structural.",
    },
    {
      t: "p",
      text: "Read them as a proxy for 'how cleanly does this stand alone', which is what the pipeline can actually measure, rather than as a forecast. Used that way they are useful. Used as a prediction they will disappoint you.",
    },
  ],
  related: [
    {
      label: "AI clip generator",
      href: "/ai-clip-generator",
      description: "The same pipeline, with the settings you control.",
    },
    {
      label: "How to turn long videos into short clips",
      href: "/blog/how-to-turn-long-videos-into-short-clips",
      description: "The manual method the pipeline automates.",
    },
    {
      label: "Best AI video repurposing tools",
      href: "/blog/best-ai-video-repurposing-tools",
      description: "Which products implement which parts well.",
    },
  ],
};

export const bestAiVideoRepurposingTools: Article = {
  slug: "best-ai-video-repurposing-tools",
  title: "Best AI Video Repurposing Tools",
  description:
    "An honest look at the AI clipping category: what the main tools cost, how their billing models differ, and which kind of user each one actually suits.",
  category: "Comparison",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 9,
  takeaways: [
    "The products do broadly the same thing. The real differences are the billing unit and the commitment.",
    "Pick on how regularly you publish, not on the feature list — the features converge.",
    "Two of the main tools have free tiers worth using before you pay anyone, including us.",
    "This is written by a vendor in the category. Read it with that in mind and check the sources.",
  ],
  body: [
    {
      t: "callout",
      tone: "warning",
      title: "Disclosure",
      text: "Zybble is one of the products in this category, and this article is published on Zybble's own site. We have tried to be genuinely useful rather than self-serving — which mostly means telling you when something else is the better choice — but you should weigh it accordingly and check the vendor pages linked at the end.",
    },
    {
      t: "p",
      text: "There are now dozens of tools that turn long video into short clips, and from the outside they are close to indistinguishable. All of them transcribe, score, cut, reframe and caption. Comparing them feature by feature produces a table where almost every cell says yes.",
    },
    {
      t: "p",
      text: "The differences that actually affect you are elsewhere: what unit you are billed in, how much you have to commit up front, and what happens in a month when you record nothing.",
    },
    {
      t: "h2",
      id: "the-billing-unit",
      text: "The billing unit is the real differentiator",
    },
    {
      t: "p",
      text: "Every tool in this category meters something, and which thing it meters changes who it is cheap for.",
    },
    {
      t: "table",
      caption: "Billing units used in the AI clipping category",
      columns: ["Metered on", "Cheap when", "Expensive when"],
      rows: [
        [
          "Minutes of source video uploaded",
          "Short recordings, many clips from each",
          "Very long recordings, few clips from each",
        ],
        [
          "Clips generated",
          "Long recordings, few clips from each",
          "You want to generate generously and discard",
        ],
        [
          "Credits drawn per job",
          "Irregular use; nothing charged in quiet months",
          "Steady heavy use, where a subscription amortises better",
        ],
      ],
    },
    {
      t: "p",
      text: "A three-hour livestream that yields two good clips costs very differently under each model. So does a twenty-minute interview that yields eight. Work out which pattern describes you before comparing headline prices — the headline price is the least informative number on any of these pages.",
    },
    {
      t: "h2",
      id: "the-commitment",
      text: "The second question: what are you committing to?",
    },
    {
      t: "p",
      text: "Most of the category is sold as a subscription with an annual discount of roughly fifty per cent. That discount is real, and it is also the mechanism by which you end up paying for the months you do not record.",
    },
    {
      t: "p",
      text: "Whether that matters depends entirely on your publishing rhythm. Someone shipping a weekly show will use every month they pay for. Someone recording in bursts around events, launches or seasons will not, and for them the annual discount is a discount on something they are not using.",
    },
    {
      t: "h2",
      id: "the-options",
      text: "The main options, and who each suits",
    },
    {
      t: "p",
      text: "Detailed pricing for each of these, with verification dates and source links, is on the comparison pages. Summarised here by the kind of user they fit.",
    },
    {
      t: "steps",
      items: [
        {
          title: "OpusClip — the complete one",
          body: "The deepest feature set in the category: editor, B-roll, scheduling to several platforms, export to Premiere and DaVinci, and a genuinely usable permanent free tier. Metered on source minutes. Suits someone who publishes steadily and wants clipping and distribution in one subscription.",
        },
        {
          title: "Klap — the one metered on output",
          body: "Charges for clips generated rather than minutes uploaded, which is the best structure in the category if your sources are very long and you only want a handful of clips. Has a documented public API. No ongoing free tier — one trial video, and downloads require a paid plan.",
        },
        {
          title: "Vizard — the one you can evaluate properly",
          body: "The most generous free tier here: sixty source minutes a month through the full pipeline. Built around a transcript editor, which is the right interface if you intend to adjust every clip by hand. Metered on uploaded minutes, and monthly billing costs roughly double the annual rate.",
        },
        {
          title: "Zybble — the one without a subscription",
          body: "One-time credit packs from $9, every feature in every pack, nothing renews. No free tier, no editor, no scheduling, no API, and several processing capabilities still shipping. Suits irregular recording and people who already own a scheduling tool. Does not suit anyone who needs the things in the previous sentence.",
        },
      ],
    },
    {
      t: "h2",
      id: "how-to-choose",
      text: "A way to choose that does not take a week",
    },
    {
      t: "p",
      text: "Feature comparison is a trap in this category, because the features converge and the table tells you nothing. Three questions get you to an answer faster.",
    },
    {
      t: "ol",
      items: [
        "How many months in the last twelve did you actually publish? If it is ten or more, a subscription is probably cheaper. If it is five, it is probably not.",
        "Do you need scheduling, an API or team workspaces? If yes, that eliminates some options immediately and the rest of the comparison is academic.",
        "Will you hand-edit every clip, or accept what comes out? If you will edit, the editor is the product and you should choose on that alone.",
      ],
    },
    {
      t: "p",
      text: "Then do the thing that actually settles it: run the same recording through two of them. The free tiers make this cheap, and clip selection quality on your specific footage is the only variable that matters and the only one no comparison table can tell you about.",
    },
    {
      t: "h2",
      id: "what-no-tool-does",
      text: "What none of them do",
    },
    {
      t: "p",
      text: "Worth stating plainly, because the category markets around it. No tool here knows your audience. None of them can tell whether a moment will land with the specific people who follow you. All of them produce candidates; all of them need you to choose.",
    },
    {
      t: "p",
      text: "Any product promising otherwise — a virality score presented as a forecast, a claim about guaranteed reach — is overselling what the underlying pipeline can measure. Treat those claims as marketing, from us as much as from anyone else.",
    },
  ],
  references: [
    {
      label: "OpusClip pricing",
      url: "https://www.opus.pro/pricing",
      supports: "OpusClip plan prices, allowances and billing unit",
    },
    {
      label: "Klap pricing",
      url: "https://klap.app/pricing",
      supports: "Klap plan prices, clip allowances and API pricing",
    },
    {
      label: "Vizard pricing",
      url: "https://vizard.ai/pricing",
      supports: "Vizard plan prices, credit allowances and free tier limits",
    },
  ],
  related: [
    {
      label: "Compare clipping tools",
      href: "/compare",
      description: "The full table, with verification dates.",
    },
    {
      label: "AI video repurposing cost guide",
      href: "/blog/ai-video-repurposing-cost-guide",
      description: "Modelling a year of cost under each billing model.",
    },
    {
      label: "OpusClip alternative",
      href: "/compare/opusclip-alternative",
      description: "The detailed head-to-head.",
    },
  ],
};

export const aiVideoRepurposingCostGuide: Article = {
  slug: "ai-video-repurposing-cost-guide",
  title: "AI Video Repurposing Cost Guide",
  description:
    "What AI clipping actually costs across the main billing models, how to work out your own cost per clip, and the charges that are easy to miss.",
  category: "Pricing",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 8,
  takeaways: [
    "Cost per clip, not headline price, is the number to compare — and it depends on your own footage.",
    "Annual discounts of around 50% are standard, and they are a commitment, not a saving, if you record irregularly.",
    "Watch for credit expiry, watermark removal thresholds and separately-billed API usage.",
    "Work out your own numbers from one real recording rather than from any vendor's example.",
  ],
  body: [
    {
      t: "p",
      text: "Pricing in this category looks simple and compares badly. Every vendor publishes a monthly figure, and those figures are close enough to each other to seem interchangeable. They are not, because they buy different units of different things.",
    },
    {
      t: "p",
      text: "This guide is about working out what you would actually pay, which requires one number from your own footage and a little arithmetic.",
    },
    {
      t: "h2",
      id: "three-models",
      text: "Three billing models, and what each one rewards",
    },
    {
      t: "p",
      text: "Almost everything in the category uses one of three structures.",
    },
    {
      t: "table",
      caption: "Billing models and their effect on cost",
      columns: ["Model", "You pay for", "Rewards", "Punishes"],
      rows: [
        [
          "Per source minute",
          "Length of what you upload",
          "Short sources, many clips each",
          "Long recordings, few clips each",
        ],
        [
          "Per generated clip",
          "Number of clips produced",
          "Long sources, selective output",
          "Generating generously and discarding",
        ],
        [
          "One-time credits",
          "Processing, when you use it",
          "Irregular recording",
          "Very heavy steady use",
        ],
      ],
    },
    {
      t: "p",
      text: "Notice that the middle column of 'rewards' and 'punishes' are opposites between the first two models. This is the whole reason the category's pricing is confusing: two vendors can both be the cheaper option, for different customers, at the same time.",
    },
    {
      t: "h2",
      id: "cost-per-clip",
      text: "Work out your cost per clip",
    },
    {
      t: "p",
      text: "The only comparable number is cost per usable clip, and 'usable' is doing real work in that sentence. A tool that produces twelve clips of which you would publish three has a cost per usable clip four times its cost per clip.",
    },
    {
      t: "steps",
      items: [
        {
          title: "Take one representative recording",
          body: "Not your shortest and not your longest. Note its exact duration in minutes.",
        },
        {
          title: "Run it through whatever you are evaluating",
          body: "Use free tiers where they exist. Note what the job cost in that tool's unit — minutes, clips or credits.",
        },
        {
          title: "Count the clips you would actually publish",
          body: "Be strict. The ones you would post under your own name, not the ones that are technically fine.",
        },
        {
          title: "Divide",
          body: "Job cost divided by usable clips. Now you have one number that compares across vendors, because it is denominated in money and your own editorial standard.",
        },
        {
          title: "Multiply by your monthly volume",
          body: "Recordings per month times cost per recording. That is your real monthly spend, which you can finally compare with a subscription price.",
        },
      ],
    },
    {
      t: "callout",
      title: "Why we are not putting example numbers here",
      text: "Any worked example we invented would be chosen to flatter the model we sell. Your cost per usable clip depends on your recording length, your content density and how strict you are — all of which we do not know. One real recording gives you a number worth trusting; our hypothetical would not.",
    },
    {
      t: "h2",
      id: "hidden-costs",
      text: "The charges that are easy to miss",
    },
    {
      t: "p",
      text: "Headline prices are honest in this category. The things that surprise people are structural, and they are all visible in the terms if you look for them.",
    },
    {
      t: "ul",
      items: [
        "Credit expiry. Some plans expire unused credits after a fixed window, so a quiet month loses capacity you already paid for. Check the window, not just the allowance.",
        "Annual commitment framing. A '50% saving' is a saving only if you use all twelve months. If you record in bursts, it is a twelve-month purchase of capacity you will partly waste.",
        "Watermark thresholds. Free tiers almost always watermark, so the real entry price is the first paid tier, not zero.",
        "Export windows. Some free tiers delete projects after a few days, which means the output is not really yours until you download it.",
        "Separately billed API usage. Where an API exists, it is usually priced per operation outside the plan allowance.",
        "Seat counts. Team plans that look cheap per month can carry a per-seat multiplier that only appears at checkout.",
      ],
    },
    {
      t: "h2",
      id: "when-manual-is-cheaper",
      text: "When doing it manually is still cheaper",
    },
    {
      t: "p",
      text: "Worth saying out loud on a vendor's website: below a certain volume, none of this is worth paying for. If you publish one long recording a month and you already own an editor, the manual method costs an afternoon and nothing else.",
    },
    {
      t: "p",
      text: "The crossover is less about volume than about whether the clips get made at all. A tool that costs $9 and produces four clips you publish is better value than a free afternoon you never find. The honest test is to look at the last three months: if the clips exist, keep doing what you are doing.",
    },
    {
      t: "h2",
      id: "zybble-numbers",
      text: "What Zybble costs, for completeness",
    },
    {
      t: "p",
      text: "Three one-time packs: $9 for 100 credits, $19 for 250, and $39 for 600. Every pack unlocks the entire product — there are no feature tiers and no monthly charge. Credits are deducted per job based on the length of the source video and the number of clips generated, and the cost of a job is shown before it runs.",
    },
    {
      t: "p",
      text: "What that means for your cost per clip depends on your footage, which is why the method above matters more than the prices. Nothing renews, so the way to find out is to buy the smallest pack and run one recording.",
    },
  ],
  references: [
    {
      label: "OpusClip pricing",
      url: "https://www.opus.pro/pricing",
      supports: "Subscription pricing and credit expiry terms",
    },
    {
      label: "Klap pricing",
      url: "https://klap.app/pricing",
      supports: "Per-clip billing and separately priced API operations",
    },
    {
      label: "Vizard pricing",
      url: "https://vizard.ai/pricing",
      supports: "Free tier limits and annual versus monthly pricing",
    },
  ],
  related: [
    {
      label: "Pricing",
      href: "/pricing",
      description: "Zybble's three one-time credit packs.",
    },
    {
      label: "Compare clipping tools",
      href: "/compare",
      description: "Published prices across the category, dated.",
    },
    {
      label: "Repurposing calculator",
      href: "/tools/video-repurposing-calculator",
      description: "Estimate volume from your own schedule.",
    },
  ],
};
