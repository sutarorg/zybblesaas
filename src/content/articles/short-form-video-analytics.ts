import type { Article } from "./types";

const article: Article = {
  slug: "short-form-video-analytics",
  title: "Short-Form Video Analytics: The Metrics Every Creator Should Track in 2026",
  description:
    "The short-form video metrics worth tracking in 2026: retention, average view duration, completion, shares and follows, and what each platform calls them.",
  category: "Explainer",
  lede: "Views count how often a clip started, not whether anyone stayed. The numbers that help you choose the next clip are retention, watch time, completion, shares and the actions that follow.",
  published: "2026-12-08",
  updated: "2026-12-08",
  readingMinutes: 13,
  body: [
    {
      type: "p",
      text: "Views are the easiest number to see and the least useful on its own: every major platform counts a view when a video starts to play, so a clip swiped past in the first second still counts. The metrics that tell you what to make next are retention, average view duration, completion, rewatches, shares and saves, and the actions that follow — profile visits, follows and clicks.",
    },
    {
      type: "p",
      text: "This guide explains what each platform means by those words, how to compare clips fairly, and how to turn a week of numbers into one decision.",
    },
    {
      type: "takeaways",
      items: [
        "A view is a start. Since August 2026 YouTube counts a view from the first frame on every format; Instagram counts every time a Reel starts or replays.",
        "Retention and watch time describe different things: how far into the clip people get, and how long they stay. Read them together.",
        "Every platform calculates them differently. Compare a clip with your own clips on the same platform, at a similar length.",
        "Shares and saves are intent: someone thought the clip was worth keeping or passing on. Count them per viewer, not in total.",
        "No platform publishes a benchmark for a good retention rate. Your own median over the last 10 to 20 clips is the fair target.",
        "One experiment at a time, one week at a time. A single clip proves nothing.",
      ],
    },
    {
      type: "h2",
      id: "views",
      text: "Why views alone mislead",
    },
    {
      type: "p",
      text: "The definition of a view changed, and it now favours the feed. [YouTube says](https://blog.youtube/inside-youtube/engaged-views-youtube-explained/) that since 24 August 2026 a view is counted from the first frame on every format, and it keeps the previous definition as “engaged views” — clicking to watch, or watching past the initial seconds. [Instagram defines views](https://help.instagram.com/202865988324236) for a Reel as the number of times it starts to play or replay, and separately reports viewers, the unique accounts that saw it on screen at least once, a figure it marks as estimated.",
    },
    {
      type: "p",
      text: "Raw view counts therefore measure distribution, not response. [Metricool's 2026 benchmark study](https://metricool.com/short-video-social-media-engagement-benchmarks-2026/), which analysed 375,462 accounts across Instagram Reels, TikTok and YouTube Shorts, groups accounts by follower count for the same reason: a thousand views is a good result for a small account and a poor one for a large one. Its findings — TikTok leading average views for accounts up to a million followers, Instagram leading among larger accounts and on shares in every tier — describe that sample. They are context, not targets, and the study does not measure retention.",
    },
    {
      type: "h2",
      id: "retention",
      text: "Retention: where the clip loses people",
    },
    {
      type: "p",
      text: "Retention is the share of the clip that viewers watched, usually drawn as a curve over time. It answers a different question from views: not how many arrived, but where they left. A steep drop in the first seconds points at the opening — the first frame, the first line, or a topic the viewer did not ask for. A drop in the middle points at pacing, a tangent, or a caption that is hard to read.",
    },
    {
      type: "p",
      text: "TikTok's Creator Academy describes retention rate as the percentage of the video that users watched, and recommends rewatching whatever is on screen at a drop-off point. [YouTube's content report](https://support.google.com/youtube/answer/12220281) includes a key-moments view of how well different moments held attention, with a typical-retention comparison against your 10 latest videos of similar length; its Shorts report adds “stayed to watch”, the percentage of times viewers stayed past the initial seconds rather than swiping away.",
    },
    {
      type: "h2",
      id: "watch-time",
      text: "Average view duration and completion",
    },
    {
      type: "p",
      text: "Average view duration is how long, on average, people watched. Completion — the share who reached the end — expresses the same idea as a percentage, and it moves with length: a 15-second clip is easier to finish than a 60-second one, so compare clips of similar length.",
    },
    {
      type: "p",
      text: "The definitions differ in ways that matter. YouTube calculates average view duration and average percentage viewed only among viewers who stayed to watch, so they describe the people who got past the opening, not everyone who saw the first frame. Instagram calculates average watch time as total watch time, replays included, divided by the number of initial views. TikTok reports average watch time and “watched full video”, the percentage who watched until the last few seconds.",
    },
    {
      type: "p",
      text: "Read the two together. A clip with a low stayed-to-watch share and a high average percentage viewed lost most people at the door but kept the few who entered; the opposite pattern won the opening and then lost the room. They call for different fixes.",
    },
    {
      type: "h2",
      id: "rewatches-shares-saves",
      text: "Rewatches, shares and saves",
    },
    {
      type: "p",
      text: "Rewatch behaviour is hidden inside watch time: Instagram includes replays, and TikTok's full-video figure can be driven by people watching to the last seconds more than once. A clip whose average watch time is close to its length is being rewatched, which usually means it is dense — check that the captions are readable before assuming the pacing is too fast.",
    },
    {
      type: "p",
      text: "Shares and saves are the clearest signals of intent, because they cost the viewer something: a share sends the clip to another person, and a save keeps it. [Instagram's explanation of Reels ranking](https://about.instagram.com/blog/announcements/instagram-ranking-explained/) lists the likelihood that a viewer reshares a Reel and watches it all the way through among its most important predictions. No platform publishes a weight for these signals, so treat them as a direction, not a formula.",
    },
    {
      type: "h2",
      id: "actions",
      text: "Comments, profile visits, follows and conversions",
    },
    {
      type: "ul",
      items: [
        "**Comments** show that the clip started a conversation. Read them for the questions they contain; those are your next clips.",
        "**Profile visits** show curiosity about who made the clip. Visits without follows mean the clip promises more than the profile delivers.",
        "**Follows and subscribers** show that the viewer wants more. Instagram reports follows from each Reel; YouTube reports subscribers by content type, including Shorts.",
        "**Clicks and conversions** show business value: a link clicked, a page viewed, a product added to a cart. The reliable version is your own — a tracked link, a landing page, a question at checkout.",
      ],
    },
    {
      type: "p",
      text: "Zybble is not part of this picture. It does not post, schedule or connect to your accounts, so it has no analytics for your clips; the numbers live in each platform, and the decisions live with you.",
    },
    {
      type: "h2",
      id: "platform-table",
      text: "What each platform calls things",
    },
    {
      type: "table",
      caption: "The same ideas, three vocabularies",
      columns: ["What you want to know", "YouTube Shorts", "Instagram Reels", "TikTok"],
      rows: [
        ["How often the clip started", "Views", "Views", "Views"],
        ["How often people stayed past the opening", "Stayed to watch (engaged views)", "Not a separate metric", "Not a separate metric"],
        ["How long people watched", "Average view duration", "Average watch time", "Average watch time"],
        ["How much of the clip was watched", "Average percentage viewed", "Average watch time against length", "Retention rate"],
        ["How many watched to the end", "Read from the retention report", "Read from watch time and length", "Watched full video"],
        ["How many different people saw it", "Unique reach (channel level)", "Viewers (estimated)", "Account-level audience data"],
        ["Where viewers came from", "How viewers find your Shorts", "Not listed in Reels insights", "Traffic source"],
        ["Whether it brought followers", "Subscribers from Shorts", "Follows", "New followers"],
      ],
    },
    {
      type: "h2",
      id: "compare-fairly",
      text: "Compare fairly",
    },
    {
      type: "p",
      text: "Most bad conclusions come from comparing things that are not comparable. Four rules keep a comparison honest.",
    },
    {
      type: "ol",
      items: [
        "**Same platform.** A view on YouTube and a view on TikTok are defined differently, and the audiences are not the same people.",
        "**Similar length.** Completion and average percentage viewed fall as clips get longer. Compare a 20-second clip with other 20-second clips.",
        "**Similar format and topic.** A tutorial and a reaction clip have different audiences and different reasons to be rewatched.",
        "**Against your own median.** Take the middle value of your last 10 to 20 clips for each metric. One breakout should not become the bar.",
      ],
    },
    {
      type: "p",
      text: "Then give it time. A clip found through search can accumulate views for weeks, while a clip carried by the feed peaks early. Judge a clip's first day against the first day of others, and its first month against the first month of others.",
    },
    {
      type: "h2",
      id: "why-clips-differ",
      text: "Why two clips on the same idea differ",
    },
    {
      type: "p",
      text: "Two clips cut from the same recording can perform very differently for reasons that have nothing to do with quality. [YouTube's discovery documentation](https://support.google.com/youtube/answer/11914225) names three external factors: topic interest, competition and seasonality. Distribution matters too — a clip shown mostly in the feed is judged by whether strangers stay, while a clip found through search is judged by whether it answers the query. And the platforms change: Metricool notes that algorithm updates, content saturation and shifting viewing habits move benchmarks from year to year.",
    },
    {
      type: "p",
      text: "This is why one experiment is not a result. A clip that did well may simply have met a topic with more interest that week.",
    },
    {
      type: "h2",
      id: "experiments",
      text: "Run one experiment at a time",
    },
    {
      type: "p",
      text: "An experiment is a clip that differs from its predecessor in one thing you can name: the opening line, the length, the caption style, the framing, the topic. Change one, keep the rest, and write down what you changed before you publish. After a week, compare the changed metric with your median — not with your best clip.",
    },
    {
      type: "ul",
      items: [
        "Opening line: compare stayed-to-watch, or the first seconds of the retention curve.",
        "Length: compare completion and average view duration, at the new length.",
        "Caption style: compare retention and rewatches, and watch the clip muted yourself.",
        "Topic: compare views, shares and follows, and expect the search-driven ones to grow slowly.",
      ],
    },
    {
      type: "h2",
      id: "weekly-workflow",
      text: "A weekly workflow",
    },
    {
      type: "p",
      text: "Twenty minutes a week is enough if you keep to the same five steps.",
    },
    {
      type: "ol",
      items: [
        "Pick the clips published in the last seven days, plus one older clip that has kept growing.",
        "Write down five numbers for each: views; the share who stayed past the opening, or the first-seconds drop on the retention curve; average watch time against length; shares and saves per thousand views; and follows.",
        "Compare each with your median for clips of that length, and mark it above, at or below.",
        "Write one sentence per clip: what it was about, and what happened.",
        "Choose one change for the next clip, and record it.",
      ],
    },
    {
      type: "p",
      text: "Once a month, look at the pattern rather than the clips: which topics, formats and lengths are consistently above your median, and which are consistently below. That pattern is your editorial brief.",
    },
    {
      type: "h2",
      id: "sample",
      text: "Reading a sample week",
    },
    {
      type: "p",
      text: "Here is an example with invented numbers, to show how the reading works. Two 30-second clips from the same recording:",
    },
    {
      type: "table",
      caption: "Two clips, illustrative numbers only",
      columns: ["Metric", "Clip A", "Clip B"],
      rows: [
        ["Views", "40,000", "12,000"],
        ["Stayed past the opening", "35%", "62%"],
        ["Average percentage viewed, of those who stayed", "60%", "78%"],
        ["Shares and saves per thousand views", "4", "19"],
        ["Follows", "90", "140"],
      ],
    },
    {
      type: "p",
      text: "Clip A was shown to far more people and lost most of them in the first seconds. Clip B reached a third as many, kept most past the opening, held them longer, and was shared or saved nearly five times as often per view. The conclusion is not that clip B is better in every way: it is that clip A's topic travels further in the feed, while clip B's opening and delivery are worth repeating — so the next clip should use A's topic with B's opening. Nothing in the table guarantees that; it is a reading of two hypothetical results.",
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "If the numbers say a clip is good but hard to find, [short-form video SEO](/blog/short-form-video-seo) is the next step. If they say people leave in the first seconds, [how to turn long videos into short clips](/blog/how-to-turn-long-videos-into-short-clips) covers choosing where a clip starts. And if several clips are working, [turning one long video into a series](/blog/short-form-video-series) is how you make the next one predictable.",
    },
  ],
  faqs: [
    {
      question: "Which metric matters most?",
      answer:
        "There is no single one. Retention and watch time tell you whether the clip holds people; shares, saves and follows tell you whether it mattered to them. Pick the one that matches the problem you are trying to solve.",
    },
    {
      question: "What is a good retention rate for a short video?",
      answer:
        "No platform publishes a target, and the numbers that circulate online are not platform data. The fair benchmark is your own median for clips of similar length, on the same platform.",
    },
    {
      question: "Do views mean the same thing on every platform?",
      answer:
        "No. YouTube counts a view from the first frame on every format and keeps engaged views as a separate measure; Instagram counts every time a Reel starts to play or replays, and reports unique viewers separately. Compare within a platform.",
    },
    {
      question: "Does Zybble show analytics for my clips?",
      answer:
        "No. Zybble does not publish, schedule or connect to your social accounts, so it has no view data. The analytics are in YouTube Studio, Instagram Insights and TikTok Studio.",
    },
    {
      question: "How often should I check?",
      answer:
        "Weekly for the five numbers above, monthly for the pattern. Checking hourly makes every clip look like a failure for its first few hours.",
    },
  ],
  related: [
    {
      label: "Short-form video SEO",
      href: "/blog/short-form-video-seo",
      description: "How to make a clip findable when someone searches for what it shows.",
    },
    {
      label: "How to turn long videos into short clips",
      href: "/blog/how-to-turn-long-videos-into-short-clips",
      description: "Choosing the moments, the boundaries and the opening of a clip.",
    },
    {
      label: "Features",
      href: "/features",
      description: "What Zybble produces, and what it leaves to you.",
    },
  ],
};

export default article;
