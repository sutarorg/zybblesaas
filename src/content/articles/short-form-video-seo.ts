import type { Article } from "./types";

const article: Article = {
  slug: "short-form-video-seo",
  title: "Short-Form Video SEO in 2026: How to Rank on TikTok, Instagram Reels and YouTube Shorts",
  description:
    "Learn how short-form video SEO works on TikTok, Instagram Reels and YouTube Shorts: keyword research, titles, captions, hashtags and measuring search traffic.",
  category: "Guide",
  lede: "Short-form video SEO makes a clip findable when someone searches for what it shows. No platform publishes a ranking formula, so this guide sticks to what they do say.",
  published: "2026-12-08",
  updated: "2026-12-08",
  readingMinutes: 13,
  body: [
    {
      type: "p",
      text: "Short-form video SEO means making a clip findable when a viewer searches for the thing it shows — inside TikTok, Instagram or YouTube, or on Google, which can surface short videos from those platforms in its own results. The practical work is small: choose a question people actually type, answer it in the first seconds, and put the words where each platform reads them.",
    },
    {
      type: "p",
      text: "Nothing here guarantees a ranking. The platforms change constantly and none publishes a complete formula, so the aim is to be clearly about one thing, and to measure whether search is finding you.",
    },
    {
      type: "takeaways",
      items: [
        "Social search is not Google SEO: the query is short, the result is a video, and the viewer decides in seconds.",
        "TikTok says the match with the search term is generally weighted most. YouTube says search ranks on title, description and video content matching the search, plus engagement for it.",
        "Research the words before you record. The search box, TikTok Creator Search Insights and Google Trends with the YouTube Search filter are free.",
        "Say the topic, show it on screen, write it in the title or caption. A clip that only implies its subject is hard to match.",
        "Hashtags label a clip; they do not lift it. Measure search separately from the feed, and repeat the clips search finds.",
      ],
    },
    {
      type: "h2",
      id: "social-search",
      text: "Social search is not Google SEO",
    },
    {
      type: "p",
      text: "On Google, a searcher usually wants a page to read. In a short-form app, they want a video that shows the answer and gets to it. The query is shorter, the result plays before it is chosen, and the results are personalised: TikTok says a viewer's past search behaviour and the videos they watch in full or skip both feed into what search shows them.",
    },
    {
      type: "p",
      text: "The platforms describe the matching part in their own words. [TikTok's help page](https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content) says search may consider how well content matches the inquiry, the hashtags and the sound used, and that for most users this content information is weighted more heavily than other factors. [YouTube](https://support.google.com/youtube/answer/141805) says search ranks videos on how well the title, description and video content match the viewer's search, and on which videos drive the most engagement for that search — so results are not simply the most-viewed videos. Instagram has published less about keyword matching for Reels; its [ranking explanation](https://about.instagram.com/blog/announcements/instagram-ranking-explained/) says each part of the app, including Reels and Search, ranks separately, and that most Reels a viewer sees come from accounts they do not follow.",
    },
    {
      type: "p",
      text: "Google is a second, smaller door. [Search Central's guide](https://developers.google.com/search/docs/monitor-debug/analyze-social-video-content) shows short videos appearing in Google results, and explains how to add a TikTok, Instagram or YouTube account as a platform property in Search Console to see the Google queries that lead people to your posts. That data covers Google only, not views inside the apps.",
    },
    {
      type: "h2",
      id: "keyword-research",
      text: "Find the words people actually type",
    },
    {
      type: "p",
      text: "Start with the words, not the clip. Three free sources will tell you what people type.",
    },
    {
      type: "ul",
      items: [
        "**The search box.** Type your topic into TikTok, Instagram and YouTube and read the suggestions before you finish typing.",
        "**TikTok Creator Search Insights.** Search for “Creator Search Insights” in the app and open the tool. [TikTok's guide](https://support.tiktok.com/en/using-tiktok/growing-your-audience/creator-search-insights) says it lists topics with search popularity, related videos and related topics, with filters such as Content gap and Searches by followers — the second needs more than 1,000 followers. Some topics are AI-generated and may be inaccurate, so check a suggestion before building on it.",
        "**Google Trends, set to YouTube Search.** The property filter switches the data to searches typed inside YouTube. [The numbers are relative](https://support.google.com/trends/answer/4355000), from 0 to 100, not search volumes, and the associated-searches panel shows what is rising.",
      ],
    },
    {
      type: "p",
      text: "None of these tools can tell you whether a phrase fits your audience. That is editorial judgement: would the person who follows you type this? Keep a short list of phrases you can answer better than the clips already ranking, and drop the ones that only look popular.",
    },
    {
      type: "callout",
      title: "Demand you researched versus demand you assume",
      text: "A phrase from a tool is a hypothesis. It becomes evidence only when your own analytics show people finding you by it. Track a handful of phrases for a few weeks before you build a format around one.",
    },
    {
      type: "h2",
      id: "where-words-go",
      text: "Put the words where each platform reads them",
    },
    {
      type: "table",
      caption: "Search on the three short-form platforms",
      columns: ["", "TikTok", "YouTube Shorts", "Instagram Reels"],
      rows: [
        ["Where the topic words go", "Caption, on-screen text, speech, hashtags", "Title, description, speech, hashtags", "Caption, on-screen text, speech, hashtags"],
        ["What the platform says", "Match with the search term is generally weighted most", "Title, description and video content must match the search", "Each surface ranks separately; Reels mostly reach non-followers"],
        ["Where search traffic shows", "Creator Search Insights → Analytics", "Analytics → Shorts → How viewers find your Shorts", "Not listed in Reels insights"],
      ],
    },
    {
      type: "h2",
      id: "say-show-write",
      text: "Say it, show it, write it",
    },
    {
      type: "p",
      text: "A search system can only match what it can read, and a viewer will only stay if they know what the clip is about. One sentence does both jobs.",
    },
    {
      type: "ol",
      items: [
        "**Say it.** “How to descale a kettle in two minutes” is a better first line than “This one trick changed everything”. The first is a phrase someone types.",
        "**Show it.** Put the same words on screen for the first seconds, large enough to read on a phone. It tells the muted viewer what the clip is, and gives the platform another readable copy of the topic.",
        "**Write it.** The title or caption should describe the answer, not the feeling. YouTube names the title and description in its search factors; TikTok treats the caption as content information.",
      ],
    },
    {
      type: "p",
      text: "You do not need the exact phrase in every field. A natural sentence containing the words a viewer would type is enough; a caption that reads like a keyword list makes the clip worse for the person you are trying to reach.",
    },
    {
      type: "h2",
      id: "captions-accessibility",
      text: "Captions, transcripts and accessibility",
    },
    {
      type: "p",
      text: "Burned-in captions do three jobs at once: they carry the message without sound, they make the clip usable for deaf and hard-of-hearing viewers, and they put the spoken words on screen. The [W3C's accessibility guidelines](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html) treat captions for prerecorded video as a Level A requirement and expect them to identify the speaker and include sounds that carry meaning.",
    },
    {
      type: "p",
      text: "Sidecar files add a quieter benefit: an SRT or VTT file is machine-readable text with timings, so it can be corrected, translated and read by assistive technology. Zybble returns both with every clip — captions in the picture, and the same words as [SRT and VTT](/features#outputs). [How to add captions to short videos](/blog/how-to-add-captions-to-short-videos) covers the choice between them.",
    },
    {
      type: "h2",
      id: "hashtags",
      text: "Hashtags: a label, not a ladder",
    },
    {
      type: "p",
      text: "Hashtags are one of the content signals TikTok names for search, and the most abused field in short-form video. Twenty tags, half about a different subject, describe a clip as everything and therefore as nothing. So does #fyp and every tag that says where the viewer is rather than what the clip is.",
    },
    {
      type: "ul",
      items: [
        "Use a handful that name the topic, the format and the audience, when those are real. #descaling is a label; #fyp is not.",
        "Keep them in the caption where a reader sees them, not hidden in a comment.",
        "Do not copy a tag block from a clip that did well on another subject.",
      ],
    },
    {
      type: "p",
      text: "On YouTube the equivalent field, tags, is described as not important and mainly useful for common misspellings. Write for the title and the first lines of the description instead.",
    },
    {
      type: "h2",
      id: "search-intent",
      text: "Match the intent behind the search",
    },
    {
      type: "p",
      text: "Someone searching “how to descale a kettle” wants a demonstration. Someone searching “best kettle for a studio flat” wants a comparison. Someone searching “kettle” wants whatever the platform thinks they will watch. Only the first two are worth a clip made for search.",
    },
    {
      type: "ul",
      items: [
        "**How-to and definition queries** are the natural fit: one question, one demonstration, one answer.",
        "**Comparison and product queries** work when the clip names the alternatives and the criterion, not when it praises the product.",
        "**Entertainment and personality clips** are found through the feed. Optimising them for a phrase usually makes them worse.",
      ],
    },
    {
      type: "p",
      text: "One clip, one question. A clip that answers three will be matched to none of them well.",
    },
    {
      type: "h2",
      id: "measure-search",
      text: "Measure search-driven discovery",
    },
    {
      type: "p",
      text: "Search traffic is easy to mistake for feed traffic, because both arrive as views. Separate them.",
    },
    {
      type: "ul",
      items: [
        "**TikTok.** Creator Search Insights has an Analytics view with two tabs: All posts and Inspired posts, the second showing posts made from a topic you found there.",
        "**YouTube.** The Shorts report shows [how viewers found your Shorts](https://support.google.com/youtube/answer/12220281) — the Shorts feed, YouTube search, channel pages, browse features, external and others.",
        "**Google.** A platform property in Search Console shows the queries that brought Google searchers to your videos. Google suggests the 24-hour filter to catch a term that is suddenly sending people to a new clip.",
      ],
    },
    {
      type: "p",
      text: "Then look at what those viewers did. Search views with poor retention mean the clip was matched to a question it did not answer; low search views with good retention mean the clip is good but not yet findable. [Short-form video analytics](/blog/short-form-video-analytics) covers the metrics.",
    },
    {
      type: "h2",
      id: "mistakes",
      text: "Mistakes that cost you the search",
    },
    {
      type: "ul",
      items: [
        "**A title written for the feed.** “You won't believe this” wins neither. Describe the content.",
        "**The topic only in the description.** The visible text — caption, on-screen text, title — does most of the work.",
        "**A question nobody types.** If no tool shows a phrase for it, the clip is for the feed.",
        "**Keyword stuffing.** It makes the caption unreadable and the clip look like spam.",
        "**Changing titles every day.** YouTube notes that a new title can change how viewers interact with a video. Change one thing, then wait.",
        "**Expecting search to replace the feed.** Search is slower and steadier, and rarely produces a spike.",
      ],
    },
    {
      type: "h2",
      id: "checklist",
      text: "A cross-platform checklist",
    },
    {
      type: "ol",
      items: [
        "Write down the question a viewer would type, and check it in each platform's search box.",
        "Check the phrase in Creator Search Insights, or Google Trends with the YouTube Search filter. Keep it only if you can answer it better than what is there.",
        "Open with a spoken line that names the topic, and put the same words on screen.",
        "Write a title or caption that states the answer in plain language.",
        "Add a few hashtags that name the subject. Leave out the generic ones.",
        "Burn in captions and keep the SRT or VTT file.",
        "Publish, then check the search or traffic-source report after a week and after a month. Write down what you changed.",
      ],
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "If you are starting from a long recording, [how to turn long videos into short clips](/blog/how-to-turn-long-videos-into-short-clips) is the process this guide sits on. For a second language, [multilingual short videos](/blog/multilingual-short-video-localization) covers subtitles and dubbing. If several clips share a subject, [turning one long video into a series](/blog/short-form-video-series) is the next step.",
    },
  ],
  faqs: [
    {
      question: "Does short-form video SEO work on all three platforms?",
      answer:
        "All three match clips to searches, but the weight of each field differs, and only TikTok and YouTube describe their search ranking in detail. The safe approach is the same everywhere: one clear question, answered early, described in the visible text.",
    },
    {
      question: "Do hashtags still matter?",
      answer:
        "They are a label. TikTok lists hashtags among the content information search may consider. A few that name the topic are useful; a long block of unrelated or generic tags is not.",
    },
    {
      question: "Do I have to say the keyword out loud?",
      answer:
        "You do not have to, but it helps twice: the viewer hears the answer they searched for, and the words end up in the captions and transcript. A natural sentence containing the phrase is enough.",
    },
    {
      question: "Can Google find my TikToks, Reels and Shorts?",
      answer:
        "Google can show short videos from those platforms in its results, and Search Console has platform properties that report the Google queries leading to them. That reporting covers Google only, not views inside the apps.",
    },
    {
      question: "Does Zybble write the title, caption and hashtags?",
      answer:
        "No. Zybble finds the moments, reframes them and adds captions, and returns SRT and VTT files. The title, description and hashtags are written by you when you publish, because they depend on where the clip is going.",
    },
  ],
  related: [
    {
      label: "Features",
      href: "/features",
      description: "Captions, aspect ratios and the files every clip comes with.",
    },
    {
      label: "How it works",
      href: "/how-it-works",
      description: "The five stages a recording passes through before you get clips.",
    },
    {
      label: "Short-form video analytics",
      href: "/blog/short-form-video-analytics",
      description: "The metrics that tell you whether search is sending you viewers.",
    },
  ],
};

export default article;
