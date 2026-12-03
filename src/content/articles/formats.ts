import type { Article } from "./types";

export const howToRepurposeYoutubeVideos: Article = {
  slug: "how-to-repurpose-youtube-videos",
  title: "How to Repurpose YouTube Videos",
  description:
    "Working through a YouTube back catalogue: which videos are worth clipping, how to prioritise years of uploads, and the rules you need to respect.",
  category: "Guide",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 8,
  takeaways: [
    "Start with your own master files, not with downloads — it is faster and avoids a rights problem.",
    "Prioritise by evergreen value, not by view count. Your best-performing video is often your least clippable.",
    "Work in batches of five videos, not chronologically through the archive.",
    "Clips of your own older videos are new to almost everyone who sees them.",
  ],
  body: [
    {
      t: "p",
      text: "A YouTube channel with two years of uploads is sitting on more short-form content than it could publish in a year. The material already exists, it has already been edited once, and nobody has to film anything. The problem is that 'repurpose the back catalogue' is not a task — it is a vague intention that never reaches the top of a list.",
    },
    {
      t: "p",
      text: "This is a way of turning it into something finishable.",
    },
    {
      t: "h2",
      id: "use-your-masters",
      text: "Start from your master files",
    },
    {
      t: "p",
      text: "The first instinct is usually to pull the video back off YouTube. Do not start there. Your original export is higher quality than anything you will retrieve, it has no platform compression artefacts, and in many cases you still have the separate audio tracks — which matters more for clipping than resolution does.",
    },
    {
      t: "callout",
      tone: "warning",
      title: "On downloading from YouTube",
      text: "YouTube's Terms of Service prohibit downloading content except through means YouTube explicitly provides. That restriction applies to third-party downloader sites regardless of who uploaded the video. For your own uploads, YouTube Studio offers a download of your video, and your own master file is better anyway. For anyone else's video, you need their permission — being able to download something is not the same as being allowed to use it.",
    },
    {
      t: "p",
      text: "If a master is genuinely lost, use YouTube Studio's own download for your own content. Treat anything you cannot retrieve that way as unavailable rather than looking for a workaround.",
    },
    {
      t: "h2",
      id: "prioritise",
      text: "Prioritise by shelf life, not by views",
    },
    {
      t: "p",
      text: "The obvious approach is to start with your most-viewed video. It is usually the wrong one. High view counts often come from topicality — a reaction, a launch, a moment — and topical content makes poor clips six months later.",
    },
    {
      t: "p",
      text: "Sort by how true the content still is instead. A video explaining something that has not changed is worth more as clip source material than one that peaked and dated.",
    },
    {
      t: "table",
      caption: "How to rank back-catalogue videos for clipping",
      columns: ["Signal", "Weight", "Why"],
      rows: [
        [
          "Still accurate today",
          "Highest",
          "Nothing else matters if the content is out of date",
        ],
        [
          "Speech-led, not montage",
          "High",
          "Clipping works on talking; it does not work on cutaways and music",
        ],
        [
          "You are on camera",
          "High",
          "Screen-recording and b-roll segments cannot be reframed to vertical",
        ],
        [
          "Covered distinct subjects",
          "Medium",
          "More subjects means more genuinely different clips",
        ],
        [
          "Strong comment engagement",
          "Medium",
          "Comments tell you which parts people reacted to",
        ],
        [
          "Total view count",
          "Low",
          "Often driven by topicality, which ages badly",
        ],
      ],
    },
    {
      t: "h2",
      id: "batching",
      text: "Work in batches of five",
    },
    {
      t: "p",
      text: "Going through an archive chronologically guarantees you stop in month three. Batching works better because each batch is a finishable unit with a visible end.",
    },
    {
      t: "steps",
      items: [
        {
          title: "Pick five videos by the ranking above",
          body: "Not ten. Five is small enough to finish in one sitting and large enough to produce a month of posts.",
        },
        {
          title: "Process all five before reviewing any",
          body: "Batching the mechanical work and then batching the judgment is faster than alternating between the two.",
        },
        {
          title: "Review the whole set in one pass",
          body: "Reviewing across five videos at once makes relative quality obvious in a way that reviewing one video's output never does.",
        },
        {
          title: "Bank the set and schedule from it",
          body: "You now have a reserve. The next batch happens when the reserve runs low, not on a calendar.",
        },
      ],
    },
    {
      t: "h2",
      id: "old-is-new",
      text: "Old content is new to almost everyone",
    },
    {
      t: "p",
      text: "The most common objection to clipping a back catalogue is that the audience has already seen it. In practice, almost none of them have. A video from eighteen months ago was seen by the subscribers you had then, most of whom did not watch it, and none of the ones who arrived since.",
    },
    {
      t: "p",
      text: "Short-form distribution also reaches mostly non-followers, which means a clip from an old video is being shown to people who have never encountered your channel at all. The archive is not a repeat; it is inventory.",
    },
    {
      t: "h2",
      id: "what-not-to-clip",
      text: "What not to bother clipping",
    },
    {
      t: "ul",
      items: [
        "Anything referencing a product version, price or feature that has since changed.",
        "Screen recordings and tutorials where the screen carries the meaning — unreadable once cropped to vertical.",
        "Videos built on music or licensed footage you cannot re-clear for a new upload.",
        "Collaborations where you do not have clip rights from the other party.",
        "Reaction and commentary content about something nobody remembers.",
        "Anything where your own position has changed since you recorded it.",
      ],
    },
    {
      t: "p",
      text: "The last one is worth taking seriously. A clip strips the hedging and the context that surrounded a claim in a long video. If you would not say it that flatly today, do not let a clip say it for you.",
    },
    { t: "clips", heading: "Clips cut from long-form uploads" },
    {
      t: "h2",
      id: "linking-back",
      text: "Pointing clips back at the original",
    },
    {
      t: "p",
      text: "A clip that stands alone is the goal, but it should still be a door. Name the original video in the post copy, and where the platform allows it, link to it. The clip earns attention; the long-form video is what converts that attention into a subscriber.",
    },
    {
      t: "p",
      text: "Do not make the clip dependent on that link, though. Most viewers will never click it, and a clip that only makes sense as a teaser is a clip that does not make sense.",
    },
  ],
  references: [
    {
      label: "YouTube Terms of Service",
      url: "https://www.youtube.com/t/terms",
      supports:
        "The restriction on downloading content except through means YouTube provides",
    },
  ],
  related: [
    {
      label: "For content creators",
      href: "/for-content-creators",
      description: "How this fits a weekly publishing rhythm.",
    },
    {
      label: "Long video to Shorts",
      href: "/long-video-to-shorts",
      description: "What changes in the format conversion.",
    },
    {
      label: "How to turn long videos into short clips",
      href: "/blog/how-to-turn-long-videos-into-short-clips",
      description: "The underlying method, step by step.",
    },
  ],
};

export const howToAddCaptionsToShortVideos: Article = {
  slug: "how-to-add-captions-to-short-videos",
  title: "How to Add Captions to Short Videos",
  description:
    "Burned-in captions versus sidecar files, where automatic transcription fails, and the safe-area mistakes that hide your captions behind the interface.",
  category: "Guide",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 7,
  takeaways: [
    "Burn captions in for short-form; use SRT or VTT where the platform supports real caption tracks.",
    "Automatic transcription fails predictably on names, jargon, accents and crosstalk — always read it.",
    "Keep captions out of the bottom third, where platform interfaces are drawn.",
    "Captions are an accessibility feature first and a reach feature second. Both are reasons to do them properly.",
  ],
  body: [
    {
      t: "p",
      text: "Captions stopped being optional on short-form video some time ago. Most of it is watched with the sound off, in public, on a device that is muted by default. A clip without captions is a clip most people scroll past without learning what it was about.",
    },
    {
      t: "p",
      text: "They are also an accessibility requirement, and it is worth being clear that this is the more important reason. Reach is a side effect of doing something that should be done anyway.",
    },
    {
      t: "h2",
      id: "burned-vs-sidecar",
      text: "Burned-in captions versus caption files",
    },
    {
      t: "p",
      text: "There are two ways to caption a video and they are not alternatives — they do different jobs.",
    },
    {
      t: "table",
      caption: "Burned-in captions compared with sidecar caption files",
      columns: ["", "Burned in", "Sidecar (SRT / VTT)"],
      rows: [
        [
          "What it is",
          "Text rendered into the video pixels",
          "A separate timed-text file alongside the video",
        ],
        [
          "User can turn it off",
          "No",
          "Yes",
        ],
        [
          "Machine readable",
          "No",
          "Yes — searchable, translatable, screen-reader friendly",
        ],
        [
          "Styling control",
          "Full",
          "Limited to what the player offers",
        ],
        [
          "Survives re-upload",
          "Always",
          "Only if you upload the file too",
        ],
        [
          "Best for",
          "Short-form feeds",
          "Platforms with real caption tracks, and archives",
        ],
      ],
    },
    {
      t: "p",
      text: "For short-form, burn them in. The feed autoplays muted and will not surface an optional caption track in time to matter. Where a platform supports a proper caption track as well, upload the sidecar file too — it makes the video searchable and gives people who need a different presentation some control.",
    },
    {
      t: "h2",
      id: "where-transcription-fails",
      text: "Where automatic transcription reliably fails",
    },
    {
      t: "p",
      text: "Automatic transcription is good enough that typing captions by hand is no longer sensible. It is not good enough to publish unread. The failures are predictable, which means they are quick to check.",
    },
    {
      t: "ul",
      items: [
        "Proper nouns. Guest names, company names and product names are the single most common error, and the most damaging — a clip about your guest that misspells their name is worse than no clip.",
        "Domain jargon. The model has no idea what your industry's acronyms are, and will substitute a common word that sounds similar.",
        "Numbers and units. '£15k' and 'fifteen thousand pounds' and 'fifteen K' are all plausible transcriptions of the same sound.",
        "Accents and dialect. Accuracy varies, and it varies most on exactly the speakers who are already under-served.",
        "Crosstalk. Two voices at once produces a transcript of neither.",
        "Homophones in context. 'Their', 'there' and 'they're' are a coin toss without strong surrounding cues.",
      ],
    },
    {
      t: "callout",
      title: "A thirty-second check that catches most of it",
      text: "Read the caption text on its own, without the video. Errors that are invisible when you can hear the audio are obvious in text, because your brain stops helpfully correcting them. Focus on names and numbers first — those are the errors that cost credibility.",
    },
    { t: "product", preview: "captions", caption: "Caption options in Zybble's export panel" },
    {
      t: "h2",
      id: "safe-areas",
      text: "The safe-area mistake",
    },
    {
      t: "p",
      text: "Every short-form platform draws its own interface over your video: the account name, the post copy, the action rail down the right-hand side, and on some surfaces its own auto-generated captions. Anything you place in those zones is covered.",
    },
    {
      t: "p",
      text: "The bottom third is the dangerous one, and it is exactly where people instinctively put captions because that is where television puts subtitles. On a vertical feed, captions belong in the middle of the frame or just above centre.",
    },
    {
      t: "ul",
      items: [
        "Keep captions and any burned-in text clear of the bottom third of the frame.",
        "Leave the right-hand edge clear for the action rail.",
        "Leave the top clear where the platform shows its own chrome.",
        "Check on an actual phone before publishing a series — the proportions are different from a desktop preview.",
      ],
    },
    {
      t: "h2",
      id: "styling",
      text: "Styling: legibility first, personality second",
    },
    {
      t: "p",
      text: "Animated word-by-word captions became the default look for short-form, and they are now so uniform that they read as a template rather than a style. There is nothing wrong with them, but legibility is what actually matters.",
    },
    {
      t: "steps",
      items: [
        {
          title: "High contrast, always",
          body: "Solid text on a solid background panel, or text with a strong outline. Semi-transparent text over moving footage is unreadable half the time by definition.",
        },
        {
          title: "Two or three lines maximum",
          body: "More than that and the viewer is reading instead of watching. Short line lengths also survive the safe-area crop better.",
        },
        {
          title: "Big enough to read at arm's length",
          body: "Preview on a phone, not on a monitor. Caption sizing that looks generous on a laptop is often marginal on a handset.",
        },
        {
          title: "One style, used consistently",
          body: "Consistency across your clips does more for recognition than any individual styling choice.",
        },
      ],
    },
    {
      t: "h2",
      id: "accessibility",
      text: "Treating captions as accessibility, not decoration",
    },
    {
      t: "p",
      text: "Captions that are accurate, legible and complete serve deaf and hard-of-hearing viewers. Captions that are decorative — words appearing one at a time with effects, partial transcriptions that summarise rather than transcribe, text that disappears faster than it can be read — do not.",
    },
    {
      t: "p",
      text: "The practical standard is simple: the caption should contain everything that is said, in the order it is said, on screen long enough to read. If a styling choice conflicts with that, the styling loses.",
    },
  ],
  related: [
    {
      label: "AI clip generator",
      href: "/ai-clip-generator",
      description: "Where captions come from in the pipeline.",
    },
    {
      label: "Long video to Shorts",
      href: "/long-video-to-shorts",
      description: "Frame specifications and safe areas.",
    },
    {
      label: "Features",
      href: "/features",
      description: "What Zybble supports for captions and export.",
    },
  ],
};

export const howToRepurposeWebinars: Article = {
  slug: "how-to-repurpose-webinars",
  title: "How to Repurpose Webinars",
  description:
    "A webinar recording is worth more than one gated replay. A thirty-day plan for turning a single event into clips, sales assets and follow-up material.",
  category: "Guide",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 8,
  takeaways: [
    "The Q&A is almost always the best material in the recording, and the least used.",
    "Slide-heavy segments do not survive the crop to vertical. Plan camera time accordingly.",
    "Clip the hooks and leave the detail behind the gate — clips create demand, the replay satisfies it.",
    "Sales gets more durable value from webinar clips than marketing does.",
  ],
  body: [
    {
      t: "p",
      text: "A webinar takes six weeks to promote, an hour to run, and about a day to be forgotten. The recording goes into a folder, the replay email goes out the next morning, and that is the end of an asset that cost more to produce than anything else in the quarter's content plan.",
    },
    {
      t: "p",
      text: "What follows is a way of getting a month of use out of it, written for teams who run events regularly rather than as a one-off.",
    },
    {
      t: "h2",
      id: "the-slide-problem",
      text: "The slide problem, which is specific to webinars",
    },
    {
      t: "p",
      text: "Podcasts and interviews clip well because they are people talking. Webinars are people talking at slides, and that difference decides how much of the recording is usable.",
    },
    {
      t: "p",
      text: "A slide cropped from 16:9 to 9:16 loses two thirds of its width, which makes the text unreadable. Charts are worse. A live product demo is worse again. None of this can be fixed afterwards, so the usable portion of a webinar recording is set during the event itself.",
    },
    {
      t: "callout",
      title: "The single highest-return change",
      text: "Put the presenter on camera full-frame for the opening framing of the problem and for the whole Q&A, rather than running the entire hour full-screen on the deck. That one decision roughly determines how much of the recording can be clipped — and it costs nothing but a note in the run sheet.",
    },
    {
      t: "h2",
      id: "where-the-value-is",
      text: "Where the value actually sits in the recording",
    },
    {
      t: "p",
      text: "Not in the presentation. The prepared section is rehearsed, slide-bound and usually the least surprising part of the event. The valuable material is everywhere else.",
    },
    {
      t: "table",
      caption: "Webinar sections ranked by clip value",
      columns: ["Section", "Clip value", "Why"],
      rows: [
        [
          "Live Q&A",
          "Highest",
          "Unrehearsed, specific, and answers questions real prospects asked",
        ],
        [
          "Opening problem framing",
          "High",
          "Usually delivered to camera before the deck appears",
        ],
        [
          "Guest or customer segments",
          "High",
          "Third-party voices carry weight your own team cannot",
        ],
        [
          "Verbal frameworks",
          "Medium",
          "A three-point answer works without the slide that illustrated it",
        ],
        [
          "Prepared slide walkthrough",
          "Low",
          "The slide carries the meaning and cannot be cropped",
        ],
        [
          "Housekeeping and demo",
          "None",
          "Nothing to clip; skip entirely",
        ],
      ],
    },
    {
      t: "h2",
      id: "thirty-day-plan",
      text: "A thirty-day plan",
    },
    {
      t: "p",
      text: "The failure mode is spending the whole recording in one email the day after. Spreading it works better because each use reaches a different audience.",
    },
    {
      t: "steps",
      items: [
        {
          title: "Day 0–1: process the recording and build the library",
          body: "Generate a generous set of candidate clips while the event is fresh. You are building a month of inventory, not choosing a post.",
        },
        {
          title: "Day 1: replay email, with the best clip embedded",
          body: "A clip in the email gets the replay opened. A bare replay link mostly does not. Registrants who did not attend are the main audience here.",
        },
        {
          title: "Week 1: two clips on the channels the registrations came from",
          body: "This is the part that reaches beyond the list. Post where the audience already was, pointing at the replay.",
        },
        {
          title: "Week 2: hand the objection-handling clips to sales",
          body: "Specific answers to specific objections, as MP4 files reps can attach to a follow-up. This is the most durable output of the whole exercise.",
        },
        {
          title: "Week 3: publish the Q&A clips",
          body: "Usually the most credible material, and it ages more slowly than anything campaign-specific.",
        },
        {
          title: "Week 4: re-post the strongest and point at the next event",
          body: "You now know which clip performed. Use it as the promotion for the next webinar rather than writing new creative.",
        },
      ],
    },
    {
      t: "h2",
      id: "gating",
      text: "Does clipping undermine the gate?",
    },
    {
      t: "p",
      text: "This is the objection that stops most teams, and it is worth answering directly: only if you publish the substance.",
    },
    {
      t: "p",
      text: "The approach that works is to clip the hooks and keep the detail behind the form. Publish the question that sets up the answer, the counterintuitive claim, the two-minute framework. Keep the step-by-step walkthrough, the full methodology and the demo in the replay. The clips make people want the thing; the gate is where they get it.",
    },
    {
      t: "p",
      text: "A gated asset nobody knows about converts at zero. Some leakage in exchange for awareness is a trade almost always worth making.",
    },
    {
      t: "h2",
      id: "sales-enablement",
      text: "The sales use, which outlives the campaign",
    },
    {
      t: "p",
      text: "Marketing tends to think of clips as distribution. The more durable value is usually internal: a library of short clips of your own experts answering specific objections, searchable by objection.",
    },
    {
      t: "p",
      text: "A rep who can send ninety seconds of their own company's expert answering the exact concern a prospect raised yesterday is doing something a slide deck cannot. And unlike a campaign asset, that clip stays useful for as long as the objection keeps coming up.",
    },
    {
      t: "ul",
      items: [
        "Name clips by the objection they answer, not by the webinar they came from.",
        "Keep them somewhere sales actually looks, not in a marketing drive.",
        "Prefer the unrehearsed Q&A answer over the polished prepared version — it reads as more honest.",
        "Re-use across deals. The objection repeats; the clip does not expire.",
      ],
    },
  ],
  related: [
    {
      label: "Webinar to clips",
      href: "/webinar-to-clips",
      description: "The product page, with the same plan as a table.",
    },
    {
      label: "For agencies",
      href: "/for-agencies",
      description: "Running this across several clients.",
    },
    {
      label: "How to add captions to short videos",
      href: "/blog/how-to-add-captions-to-short-videos",
      description: "Making clips readable on a muted feed.",
    },
  ],
};
