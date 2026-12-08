import type { Article } from "./types";

const article: Article = {
  slug: "multilingual-short-video-localization",
  title: "How to Make Multilingual Short Videos: Captions, Subtitles and AI Dubbing",
  description:
    "Three ways to make a short video multilingual — subtitles, burned-in captions and AI dubbing — with the trade-offs, the platform tools and a review checklist.",
  category: "Guide",
  lede: "A short video reaches a second language in one of three ways: translated subtitles, captions burned into a separate version, or a dubbed audio track. Each has a cost, a risk and a place where it works best.",
  published: "2026-12-08",
  updated: "2026-12-08",
  readingMinutes: 13,
  body: [
    {
      type: "p",
      text: "There are three practical ways to make a short video multilingual. You can add translated subtitles as a sidecar file, burn translated captions into a separate version, or replace the voice with a dubbed audio track. Subtitles are the cheapest and the easiest to correct. Burned-in captions are the only option that works for a viewer who never turns subtitles on. Dubbing reaches people who would not read at all, and is the most likely to go wrong.",
    },
    {
      type: "p",
      text: "This guide compares the three, explains how automatic dubbing works on the platforms that offer it, and sets out the review step that keeps a translation from damaging trust. Zybble does not translate or dub: it produces captions in the language that is spoken and returns SRT and VTT files, which is where a translation workflow starts.",
    },
    {
      type: "takeaways",
      items: [
        "Translation changes the words. Localisation keeps the meaning: units, examples, names, formality and humour all need a decision.",
        "Subtitles can be corrected after publishing. Burned-in captions cannot, and YouTube's automatic dubs can only be regenerated.",
        "Automatic dubbing exists on YouTube and on Instagram and Facebook, for specific languages. Check the pair before you plan around it.",
        "The errors cluster in the same places: names, idioms, jargon, numbers and units. Review those first.",
        "A machine translation nobody checked is the fastest way to lose a new audience.",
        "Translate the title and description too, where the platform supports it. A dubbed video with an untranslated title is still hard to find.",
      ],
    },
    {
      type: "h2",
      id: "why",
      text: "Why a second language is worth the effort",
    },
    {
      type: "p",
      text: "The audience is already there, and the platforms have built the plumbing. [YouTube says](https://blog.youtube/news-and-events/youtube-auto-dubbing-expressive-speech/) automatic dubbing is available to everyone across 27 languages, and that in December 2025 it averaged more than six million daily viewers who watched at least ten minutes of auto-dubbed content. In a post about serialized short dramas, YouTube credits [multi-language audio, subtitle localisation and localised metadata](https://blog.youtube/culture-and-trends/the-evolution-of-web-series-on-youtube-microdramas/) with letting a series filmed in one country find an audience in another without extra dubbing costs.",
    },
    {
      type: "p",
      text: "Meta's research points the same way for India: a [Meta-commissioned Ipsos study](https://about.fb.com/news/2026/06/reels-is-shaping-indias-video-first-future-across-gen-z-women-bharat/) of more than 4,000 respondents across 23 cities found 97 per cent of surveyed users watch video on Meta's platforms daily. Those are self-reported survey figures from a platform with an interest in the answer, so read them as a description of that sample, not a forecast for your channel.",
    },
    {
      type: "p",
      text: "The case for a second language is not that a clip will go viral somewhere else. It is that a viewer who searches in their own language can find a clip that already answers their question.",
    },
    {
      type: "h2",
      id: "translation-localisation",
      text: "Translation is not localisation",
    },
    {
      type: "p",
      text: "A translation swaps words. A localisation keeps the meaning intact in the new context, which takes a few more decisions.",
    },
    {
      type: "ul",
      items: [
        "**Units and formats.** Kilometres or miles, Celsius or Fahrenheit, 24-hour or 12-hour time, and the order of day and month.",
        "**Names and brands.** Whether to transliterate, translate or leave a product name in the original script.",
        "**Formality and register.** Many languages distinguish a formal from an informal “you”; a tutorial and a comedy clip want different choices.",
        "**Idioms and humour.** A phrase that is funny in one language is often merely confusing in another. A translator who knows both cultures will rewrite rather than translate literally.",
        "**Examples.** A reference everyone in one country recognises may need replacing, not translating.",
      ],
    },
    {
      type: "p",
      text: "None of this needs a large budget. It needs a person who knows the language well enough to make the calls, and a note of the decisions so the next clip is consistent.",
    },
    {
      type: "h2",
      id: "three-options",
      text: "Subtitles, burned-in captions or dubbing",
    },
    {
      type: "table",
      caption: "Three ways to make a short video multilingual",
      columns: ["", "Translated subtitles", "Burned-in captions per language", "Dubbed audio"],
      rows: [
        ["What it is", "A timed text file the player loads", "Translated text drawn into the picture", "A new audio track"],
        ["Who it reaches", "Viewers with subtitles on", "Everyone, including muted viewers", "Viewers who listen rather than read"],
        ["Correctable after publishing", "Yes", "No — make the version again", "Platform-dependent; not for YouTube's automatic dubs"],
        ["Effort", "Low: translate the transcript, keep the timings", "Medium: one render per language", "Medium to high: translation, voice, timing, review"],
        ["Main risk", "Nobody sees it if subtitles are off", "Several versions to manage", "Wrong tone, a wrong name, a voice that does not fit"],
        ["Strongest for", "Platforms with good subtitle support", "Feeds, where viewing starts muted", "Tutorials and stories, where voice carries the meaning"],
      ],
    },
    {
      type: "h2",
      id: "how-ai-dubbing-works",
      text: "How AI dubbing works",
    },
    {
      type: "p",
      text: "Automatic dubbing is a pipeline of four steps: the original speech is transcribed, the text is translated, a synthetic voice speaks the translation in roughly the original timing, and — where the platform offers it — the lip movement is adjusted to match. [YouTube's help page](https://support.google.com/youtube/answer/15569972) says automatic dubbing generates translated audio tracks, marks the video as auto-dubbed in its description, and lets viewers switch between the original and the dubbed track. [Meta says](https://about.fb.com/news/2025/10/discover-reels-around-world-meta-ai-translation/) its translation mimics the sound and tone of the creator's voice, with optional lip syncing, and labels every translated Reel “Translated with Meta AI”.",
    },
    {
      type: "p",
      text: "The details that matter are in the settings. YouTube lists the cases where a video is not eligible: more than 120 minutes, little or no speech, an unsupported or undetected source language, speech too fast to dub listenably, or a copyright claim. It also says dubs may contain errors from mispronunciations, accents, dialects and background noise; that proper nouns, idioms and jargon are hard; and that matching the dubbed voice to the original is not always successful.",
    },
    {
      type: "p",
      text: "Two controls are worth knowing. Setting the original video or channel language correctly matters, because a wrong setting produces mistranslated dubs. And YouTube offers a “Manually review dubs before publishing” option — without it, dubs can go live without you hearing them.",
    },
    {
      type: "h2",
      id: "accuracy",
      text: "Accuracy and cultural context: what machines get wrong",
    },
    {
      type: "p",
      text: "Machine translation is good at ordinary sentences and unreliable at exactly the places where your clip is most specific.",
    },
    {
      type: "ul",
      items: [
        "**Names.** People, companies and products. A mispronounced founder's name is the error an audience notices first.",
        "**Technical terms.** The vocabulary of your field, which a general model has seen less often than everyday speech.",
        "**Idioms and expressions.** Translated literally they become nonsense; translated freely they can change the claim.",
        "**Numbers and units.** Fifteen and fifty, per cent and percent, a currency symbol on the wrong side.",
        "**Tone.** Sarcasm, hesitation and emphasis do not survive a flat synthetic delivery.",
      ],
    },
    {
      type: "p",
      text: "The fix is a short glossary and a human pass. Write down how each name, product and technical term should be handled, give it to whatever tool or translator you use, and have a fluent speaker read the result against the original.",
    },
    {
      type: "h2",
      id: "speaker-identity",
      text: "Speaker identity and tone",
    },
    {
      type: "p",
      text: "The voice is part of the message. A comedian's timing, a founder's hesitation, a teacher's warmth — a dubbed voice that loses those is a different performance. The platforms have responded: YouTube's expressive speech is designed to carry pitch and intonation into the dub, and Meta says its translation preserves the creator's sound and tone.",
    },
    {
      type: "p",
      text: "That still leaves a choice. When the speaker's delivery is the reason to watch, subtitles keep the original performance intact. When the content is a procedure — a recipe, a repair, a software step — a dubbed voice is usually worth the risk.",
    },
    {
      type: "h2",
      id: "languages",
      text: "Indian and international versions",
    },
    {
      type: "p",
      text: "Language support is specific, and it changes. YouTube's current table lets an English video be dubbed into Arabic, Bengali, Dutch, French, German, Hebrew, Hindi, Indonesian, Italian, Japanese, Korean, Malayalam, Polish, Portuguese, Punjabi, Russian, Spanish, Tamil, Telugu and Ukrainian, and a Hindi video into Bengali and English. On Instagram and Facebook, Meta's Reels translation supports English, Hindi, Portuguese, Spanish, Bengali, Tamil, Telugu, Marathi and Kannada, with French, German, Italian, Japanese and Korean added on Instagram. The Languages page in YouTube Studio shows what is available for a specific video.",
    },
    {
      type: "p",
      text: "For Indian language versions, the script matters as much as the words. Burned-in captions need a font that renders the script properly — Devanagari, Bengali-Assamese, Tamil, Telugu, Kannada and Malayalam each have their own — and a line length that suits it. Test a rendered clip on a phone before you make ten.",
    },
    {
      type: "h2",
      id: "accessibility",
      text: "Accessibility and caption quality",
    },
    {
      type: "p",
      text: "Translated captions are an accessibility feature as much as a growth one. The [W3C's guidelines](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html) treat captions for prerecorded video as a Level A requirement, and expect them to identify who is speaking and to include sounds that carry meaning. A translated track that drops the speaker labels and sound cues is a weaker caption, in any language.",
    },
    {
      type: "p",
      text: "Reading speed matters more in a second language: keep lines short, keep the timings from the original transcript, and do not let a translation run longer than the sentence it replaces. [How to add captions to short videos](/blog/how-to-add-captions-to-short-videos) covers placement and reading speed.",
    },
    {
      type: "h2",
      id: "review",
      text: "Review before publishing",
    },
    {
      type: "ol",
      items: [
        "Read the translated text against the original, sentence by sentence. Check names, numbers, units and technical terms first.",
        "Have a fluent speaker watch the clip once with the sound off and once with it on. Can they follow it without the original?",
        "For a dub, listen for the voice: does it match the speaker's age, gender and energy, and does the timing land on the picture?",
        "Check the title, description and hashtags in the new language. On YouTube, [translated titles and descriptions](https://support.google.com/youtube/answer/13338784) are what search reads for a viewer searching in that language.",
        "Confirm the disclosure. Translated and auto-dubbed videos are labelled by the platform; a dub you made yourself should say so in the description.",
      ],
    },
    {
      type: "h2",
      id: "workflow",
      text: "A workflow that holds up",
    },
    {
      type: "ol",
      items: [
        "Pick the second language from evidence: where your viewers are, what they search in, and what the platform's tools support.",
        "Transcribe the clip in the original language and correct it. Every later step inherits its errors.",
        "Translate the corrected transcript with a glossary, then have a person edit it for meaning.",
        "Choose the format: sidecar subtitles, a burned-in version, a dub, or subtitles plus a dub.",
        "Produce the versions, review them, and publish with a translated title and description.",
        "Measure them separately. A version with fewer views and better retention is a better start than one with neither.",
      ],
    },
    {
      type: "h2",
      id: "mistakes",
      text: "Mistakes that damage trust",
    },
    {
      type: "ul",
      items: [
        "**Publishing an unreviewed dub.** YouTube's automatic dubs cannot be edited, so an unreviewed error stays until it is regenerated.",
        "**Machine-translating burned-in captions with no check.** A wrong word in the picture cannot be fixed.",
        "**Leaving the title in the original language.** The dub is invisible to the search that would have found it.",
        "**Mixing scripts, or using a font without the glyphs.** Missing characters look like carelessness.",
        "**Dubbing clips that are music, sound effects or silence.** Platforms filter some of these out; the rest sound wrong.",
        "**Translating a customer's words without asking.** A testimonial is a person's statement; ask before putting it in another language.",
        "**Forgetting the label.** Viewers are entitled to know a voice is synthetic.",
      ],
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "The [features page](/features#capabilities) lists the caption controls and the files every clip returns. [Short-form video SEO](/blog/short-form-video-seo) covers how a translated title and description change what a clip can be found for. And if a second language is the start of a bigger plan, [turning one long video into a series](/blog/short-form-video-series) gives a translated clip somewhere to go.",
    },
  ],
  faqs: [
    {
      question: "Does Zybble translate or dub my videos?",
      answer:
        "No. Zybble produces captions in the language that is spoken — English, Spanish, French, German, Portuguese, Italian, Dutch, Hindi or Japanese, or automatic detection — and returns SRT and VTT files with every clip. Those files are the starting point for a translation: translate the text, keep the timings, and upload the result where a platform accepts a subtitle file.",
    },
    {
      question: "Which is better: subtitles or dubbing?",
      answer:
        "Subtitles are cheaper, reversible and keep the original performance. Dubbing reaches viewers who will not read, and suits instructional content. Many creators use both: a dubbed track for the main language they are targeting, and subtitles for everyone else.",
    },
    {
      question: "Is automatic dubbing free?",
      answer:
        "YouTube's automatic dubbing is included for eligible channels and videos. Meta says its Reels translation is free for public Instagram accounts and for Facebook creators with 1,000 followers or more, where Meta AI is available. Language pairs change, so check the current settings.",
    },
    {
      question: "Can I edit an automatic dub?",
      answer:
        "Not on YouTube. Its help page says automatic dubs cannot be edited; if a dub is mistranslated, correcting the original video language causes it to be generated again. You can also upload your own dubbed track, or turn automatic dubbing off.",
    },
    {
      question: "Do translated titles and descriptions help search?",
      answer:
        "On YouTube, yes: the help page on multi-language features says search systems look at translated titles and descriptions to provide results in the viewer's language. On other platforms, write the caption in the language of the clip.",
    },
  ],
  related: [
    {
      label: "Features",
      href: "/features",
      description: "Caption styles, the nine supported languages and the files every clip returns.",
    },
    {
      label: "Short-form video SEO",
      href: "/blog/short-form-video-seo",
      description: "How titles, captions and descriptions change what a clip can be found for.",
    },
    {
      label: "How to add captions to short videos",
      href: "/blog/how-to-add-captions-to-short-videos",
      description: "Styles, placement, reading speed and the sidecar files.",
    },
  ],
};

export default article;
