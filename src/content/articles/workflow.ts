import type { Article } from "./types";

export const howToTurnLongVideosIntoShortClips: Article = {
  slug: "how-to-turn-long-videos-into-short-clips",
  title: "How to Turn Long Videos Into Short Clips",
  description:
    "A practical method for cutting short clips out of long recordings: how to find moments worth posting, where to cut them, and what to fix before exporting.",
  category: "Guide",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 9,
  takeaways: [
    "The hard part is finding the moments, not cutting them — budget your attention accordingly.",
    "A clip works when it makes sense to someone who has not seen the rest of the recording.",
    "Cut on speech boundaries, not on a stopwatch; a complete thought beats a tidy thirty seconds.",
    "Captions are not optional, because most short-form is watched on mute.",
  ],
  body: [
    {
      t: "p",
      text: "Everyone with a long-form back catalogue has had the same thought: there are at least a dozen good moments in here, and they would all work as short videos. The thought rarely survives contact with the work. Three hours later you have one clip, you have watched your own episode twice, and the enthusiasm is gone.",
    },
    {
      t: "p",
      text: "This guide is the method that makes it repeatable. It is tool-agnostic — the logic is the same whether you cut by hand in a timeline or run the recording through software. Where automation changes the economics, that is called out.",
    },
    {
      t: "h2",
      id: "the-real-problem",
      text: "The bottleneck is search, not editing",
    },
    {
      t: "p",
      text: "Cutting a clip takes a couple of minutes once you know where it starts and ends. Deciding where it starts and ends in a ninety-minute recording takes an hour of watching. That asymmetry is the whole problem, and it explains why clip production is usually the first thing to fall off a content schedule.",
    },
    {
      t: "p",
      text: "It also explains why 'get faster at editing' is the wrong fix. Shaving thirty seconds off each export does nothing about the hour you spent finding the moments. Any real improvement has to attack the search.",
    },
    {
      t: "p",
      text: "There are three ways to attack it: mark moments live while recording, work from a transcript instead of the video, or have software score the transcript for you. The first is free and unreliable because you forget. The second is the single biggest manual improvement available. The third is what tools like Zybble automate.",
    },
    {
      t: "h2",
      id: "work-from-the-transcript",
      text: "Work from the transcript, not the timeline",
    },
    {
      t: "p",
      text: "Scrubbing a video to find a moment is slow because video is a linear medium you can only sample. Text is random access. You can read ninety minutes of transcript in roughly fifteen, skim it in five, and search it instantly.",
    },
    {
      t: "p",
      text: "Generate a timestamped transcript, read it with a highlighter, and mark every passage that could stand alone. Do not judge quality yet — mark generously and cut later. You are building a candidate list, not a publishing schedule.",
    },
    {
      t: "callout",
      title: "A test that saves a lot of time",
      text: "Read the marked passage out loud to yourself without any surrounding context. If you find yourself adding a sentence of explanation, the passage is not a clip — it is a fragment of one, and the explanation you just improvised needs to be inside the cut.",
    },
    {
      t: "h2",
      id: "what-makes-a-clip-work",
      text: "What makes a passage work as a clip",
    },
    {
      t: "p",
      text: "Four properties show up repeatedly in clips that perform, and all four are visible in a transcript before you touch an editor.",
    },
    {
      t: "steps",
      items: [
        {
          title: "It is self-contained",
          body: "The clip carries its own context. Nothing in it depends on something said earlier in the recording. This is the one property that cannot be fixed in the edit — if the setup is not in the passage, the clip does not work.",
        },
        {
          title: "It opens on something, not into something",
          body: "The first sentence should be the interesting one. A clip that spends five seconds clearing its throat has lost most of its audience before the substance arrives.",
        },
        {
          title: "It has a shape",
          body: "A question and its answer. A claim and its justification. A story with a start and an end. Shapeless clips feel like eavesdropping on the middle of a conversation, because that is what they are.",
        },
        {
          title: "It says something specific",
          body: "Agreeable generalities perform badly even when delivered energetically. A concrete number, a named example or a contrarian claim gives the viewer a reason to stay.",
        },
      ],
    },
    {
      t: "h2",
      id: "where-to-cut",
      text: "Where to put the cut points",
    },
    {
      t: "p",
      text: "Cut on speech boundaries, not on a stopwatch. The instinct to target 'about thirty seconds' produces clips that end mid-clause, and a clip that ends mid-clause reads as broken rather than brief.",
    },
    {
      t: "ul",
      items: [
        "Start at the beginning of a sentence, not mid-breath. If the speaker says 'and so the thing is…', start at 'the thing is'.",
        "End on a full stop with a beat of silence after it. Trailing audio from the next sentence is the most common amateur tell.",
        "Keep the question in when clipping an interview answer — it is free context and usually the best possible opening line.",
        "Trim filler at the front aggressively and at the back gently. A clip that ends a half-second early feels abrupt; one that ends a half-second late feels sloppy.",
        "Let length follow the moment. A ninety-second answer that holds is better than the same answer amputated to fit a target.",
      ],
    },
    {
      t: "h2",
      id: "reframing",
      text: "Reframing from landscape to vertical",
    },
    {
      t: "p",
      text: "A 16:9 frame cropped to 9:16 loses roughly two thirds of its width. Something has to decide what survives, and the answer is almost always the person who is talking.",
    },
    {
      t: "p",
      text: "For single-speaker footage this is straightforward: centre on the speaker and hold. For two people on opposite sides of a wide frame it is harder — either the crop follows the active speaker, which needs the cut to track speaker changes, or you stack both in a split frame and accept smaller faces. Footage where the meaning sits in a shared screen or a whiteboard usually cannot be reframed at all, and is better left as a landscape clip.",
    },
    {
      t: "callout",
      tone: "warning",
      title: "Check the safe area before you export",
      text: "Every short-form platform draws its own interface over your video — captions, the account name, the action rail down the right side. Content placed in the bottom third or the right edge will be covered. Keep faces and burned-in text away from those zones, or you will discover the problem after publishing.",
    },
    {
      t: "h2",
      id: "captions",
      text: "Captions, and why they are not optional",
    },
    {
      t: "p",
      text: "Short-form is largely consumed on mute, in public, with the sound off by default. A clip without captions is a clip most people will scroll past without ever knowing what it was about.",
    },
    {
      t: "p",
      text: "Automatic transcription has become good enough that typing captions by hand is no longer a reasonable use of anyone's time, but it still fails in predictable places: proper nouns, company names, technical jargon, accents and anyone talking over anyone else. Read every caption before exporting. It takes thirty seconds and it is the difference between looking careful and looking automated.",
    },
    { t: "clips", heading: "Clips cut from long-form recordings" },
    {
      t: "h2",
      id: "doing-it-at-scale",
      text: "Doing this repeatedly without it eating your week",
    },
    {
      t: "p",
      text: "The manual version of this method works, and for one recording a month it is the right choice — the tooling is not worth setting up. The problem is that it scales linearly. Four recordings a month is four times the reading, four times the marking, four times the exporting.",
    },
    {
      t: "p",
      text: "This is the point where automation earns its place, and it is worth being precise about what it replaces. Software can transcribe, score the transcript for self-contained passages, place cut points on speech boundaries, reframe around the speaker and generate captions. What it cannot do is know your audience, recognise the moment that lands because of a shared reference, or decide what is worth putting your name on.",
    },
    {
      t: "p",
      text: "So the honest division of labour is: let the machine produce a generous set of candidates, then spend your attention entirely on choosing between them. That is a much better use of an hour than scrubbing a timeline.",
    },
    {
      t: "table",
      caption: "Which steps to automate and which to keep",
      columns: ["Step", "Automate?", "Why"],
      rows: [
        ["Transcribing", "Yes", "No judgment involved, and machines are faster and cheaper"],
        ["Finding candidates", "Yes", "The slowest manual step by far"],
        ["Placing cut points", "Yes", "Speech boundaries are detectable from a transcript"],
        ["Reframing", "Yes", "Speaker tracking is mechanical work"],
        ["Generating captions", "Yes", "But always read them before exporting"],
        ["Choosing what to publish", "No", "This is the part that decides whether any of it works"],
        ["Writing the post copy", "No", "Your voice, your audience, your call"],
      ],
    },
    {
      t: "h2",
      id: "checklist",
      text: "The short version",
    },
    {
      t: "ol",
      items: [
        "Get a timestamped transcript of the whole recording.",
        "Mark every passage that could stand on its own, generously.",
        "Discard anything that needs context the passage does not contain.",
        "Set cut points on sentence boundaries, question included.",
        "Reframe around whoever is speaking; skip anything screen-dependent.",
        "Caption it, then read the captions.",
        "Check the bottom third and right edge for platform overlays.",
        "Export at 1080 × 1920 and keep it under three minutes.",
      ],
    },
  ],
  references: [
    {
      label: "Zybble — platform specifications and verification dates",
      url: "/long-video-to-shorts#specs",
      supports:
        "Published resolution, aspect ratio and length limits for YouTube Shorts, Instagram Reels and TikTok",
    },
  ],
  related: [
    {
      label: "Long video to Shorts",
      href: "/long-video-to-shorts",
      description: "Platform specs and what changes in the conversion.",
    },
    {
      label: "How AI video clipping works",
      href: "/blog/how-ai-video-clipping-works",
      description: "The pipeline behind automatic clip selection.",
    },
    {
      label: "How to add captions to short videos",
      href: "/blog/how-to-add-captions-to-short-videos",
      description: "Burned-in versus sidecar, and what to check.",
    },
  ],
};

export const howToMakePodcastClips: Article = {
  slug: "how-to-make-podcast-clips",
  title: "How to Make Podcast Clips",
  description:
    "Choosing, cutting and captioning podcast clips that work without the episode around them — and the recording decisions that make the whole job easier.",
  category: "Guide",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 8,
  takeaways: [
    "Interview audio clips better than monologue because the question supplies the context for free.",
    "Separate microphones and fewer interruptions improve clips more than better cameras do.",
    "Keep the question in the clip. It is the cheapest possible hook.",
    "Decide clip usage with guests in the release, before you publish anything.",
  ],
  body: [
    {
      t: "p",
      text: "Podcast clips are the easiest short-form content to make and the easiest to make badly. Easy because the format hands you natural boundaries; badly because a conversation that was fascinating for an hour can be completely incomprehensible in a forty-second slice.",
    },
    {
      t: "h2",
      id: "why-interviews-clip-well",
      text: "Why conversation is the best source material there is",
    },
    {
      t: "p",
      text: "A clip has to establish its own context in the first few seconds. Interview footage does that structurally: somebody asks a question, somebody answers it. The question is the setup, the answer is the payoff, and the pair is self-contained by construction.",
    },
    {
      t: "p",
      text: "Compare that with a solo monologue, where context accumulates over several minutes. There is nothing wrong with monologue as a format — it simply offers fewer natural cut points, so the same runtime yields fewer usable clips.",
    },
    {
      t: "callout",
      title: "Keep the question in",
      text: "The most common mistake in podcast clipping is starting at the answer because the question 'wastes' three seconds. Those three seconds are doing more work than anything else in the clip. A viewer who lands on 'so why did you actually leave?' knows exactly what they are watching.",
    },
    {
      t: "h2",
      id: "recording-decisions",
      text: "The recording decisions that decide clip quality",
    },
    {
      t: "p",
      text: "Everything downstream reads the audio. Transcription quality determines caption quality, and if you use software to find moments, it determines selection quality too. This makes microphone discipline more valuable than camera upgrades, which is not where most shows spend their money.",
    },
    {
      t: "steps",
      items: [
        {
          title: "One microphone per speaker, close to the mouth",
          body: "A shared room mic picks up everyone at roughly equal volume plus the room itself. Transcription degrades, and so does any attempt to detect who is speaking for reframing.",
        },
        {
          title: "A separate track per speaker where you can",
          body: "Isolated tracks make crosstalk recoverable rather than permanent. If your setup supports it, this is the single highest-value change available.",
        },
        {
          title: "Ask guests to let sentences finish",
          body: "Enthusiastic interruption makes for a warm conversation and a terrible transcript. A brief word before recording costs nothing and improves every clip.",
        },
        {
          title: "Say names and terms clearly the first time",
          body: "Automatic transcription learns nothing about your domain. The first clear utterance of a company name or technical term is what you will be correcting later if it is mumbled.",
        },
        {
          title: "Leave a beat between topics",
          body: "Silence is a cut point. A show that moves between subjects with a short pause is substantially easier to clip than one that runs continuously.",
        },
        {
          title: "Keep everyone on camera",
          body: "If the camera only ever shows the host, there is nothing to reframe around when the guest is the one saying something worth clipping.",
        },
      ],
    },
    {
      t: "h2",
      id: "choosing-moments",
      text: "Choosing which moments to clip",
    },
    {
      t: "p",
      text: "Go through the episode looking for five specific shapes. They cover most of what works, and having a list stops the search turning into an hour of undirected re-listening.",
    },
    {
      t: "ul",
      items: [
        "The direct answer — a question asked plainly and answered plainly, with no digression in between.",
        "The disagreement — the moment a guest pushes back on something, which carries tension a monologue cannot.",
        "The specific story — a short anecdote with a beginning and an end, told once rather than circled back to.",
        "The contrarian claim — a statement that contradicts the obvious position, stated in one sentence.",
        "The practical answer — a concrete 'here is how you actually do it', which travels further than opinion.",
      ],
    },
    {
      t: "p",
      text: "What rarely works: in-jokes, callbacks to earlier episodes, and the warm rambling middle section where everyone is enjoying themselves. All three are good podcasting and bad clips, because they depend on context a new viewer does not have.",
    },
    {
      t: "h2",
      id: "cutting-and-captioning",
      text: "Cutting and captioning",
    },
    {
      t: "p",
      text: "Cut at sentence boundaries, keep the question, and let the clip be as long as the moment requires. Then caption it, and read the captions — guest names and company names are where automatic transcription fails most reliably, and a misspelled guest name in a clip about your guest is an unforced error.",
    },
    { t: "clips", heading: "Podcast and interview clips" },
    {
      t: "h2",
      id: "guest-permission",
      text: "Guest permission, which is not a technical problem",
    },
    {
      t: "p",
      text: "Publishing a clip of someone is a different act from publishing the episode they agreed to appear on, and a surprising number of shows have never thought about the distinction. Most standard guest releases cover clip usage. If yours does not, add it — the conversation is much smaller before publication than after.",
    },
    {
      t: "p",
      text: "This matters more for clips than full episodes because clips travel further and without context. A guest who was relaxed about a ninety-minute conversation may feel differently about forty seconds of it circulating on its own.",
    },
    {
      t: "h2",
      id: "cadence",
      text: "A cadence that survives a busy week",
    },
    {
      t: "p",
      text: "The realistic failure mode is not making bad clips. It is making none, because the episode went out and the week moved on. Two habits prevent that.",
    },
    {
      t: "ol",
      items: [
        "Clip in the same session as the episode export, while the conversation is still fresh and you remember which bits landed.",
        "Generate more candidates than you need, publish the best two or three, and bank the rest. A small reserve means a quiet week still has something to post.",
      ],
    },
  ],
  related: [
    {
      label: "Podcast clip maker",
      href: "/podcast-clip-maker",
      description: "The product page for interview and conversation footage.",
    },
    {
      label: "Multiple clips from one podcast",
      href: "/blog/multiple-clips-from-one-podcast",
      description: "Getting a week of posts from a single recording.",
    },
    {
      label: "Convert interviews into short videos",
      href: "/blog/convert-interviews-into-short-videos",
      description: "Two-speaker framing and crosstalk problems.",
    },
  ],
};

export const multipleClipsFromOnePodcast: Article = {
  slug: "multiple-clips-from-one-podcast",
  title: "How to Create Multiple Clips From One Podcast",
  description:
    "One episode can carry a week of posts if you mine it deliberately. A method for extracting varied clips from a single recording without repeating yourself.",
  category: "Guide",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 7,
  takeaways: [
    "Mine one episode for different shapes of clip, not several versions of the same moment.",
    "Vary length deliberately — a feed of six near-identical 30-second clips reads as spam.",
    "Keep a reserve. Publishing everything the same week wastes the back half of the episode.",
    "Diminishing returns are real: the fifth clip from an episode is usually weaker than the first.",
  ],
  body: [
    {
      t: "p",
      text: "The pitch for repurposing is always the same: one recording becomes a week of content. It is true, and it is also where most people go wrong, because they take one good moment and cut it four slightly different ways rather than finding four different moments.",
    },
    {
      t: "h2",
      id: "diminishing-returns",
      text: "Be honest about diminishing returns",
    },
    {
      t: "p",
      text: "Every episode has a ranked list of moments, whether you make it explicitly or not. The best one is clearly the best. The second is good. By the sixth, you are posting something you would not have chosen if it were the only option.",
    },
    {
      t: "p",
      text: "That curve is steeper for some episodes than others, and the main variable is how much genuinely distinct ground the conversation covered. A ninety-minute interview that moved through six subjects has six starting points. A ninety-minute interview that circled one subject has one, no matter how good that subject was.",
    },
    {
      t: "callout",
      title: "The useful question",
      text: "Not 'how many clips can I get from this?' but 'how many distinct things were actually said?'. The second question gives you a realistic number before you start cutting, and stops you padding a thin episode into a week of weak posts.",
    },
    {
      t: "h2",
      id: "mine-for-variety",
      text: "Mine for variety, not volume",
    },
    {
      t: "p",
      text: "Work through the episode once per clip type rather than once overall. It is slower per pass and much faster in total, because each pass has a single criterion instead of a vague sense of 'is this good'.",
    },
    {
      t: "table",
      caption: "Clip types to look for in a single episode",
      columns: ["Type", "What you are looking for", "Typical length"],
      rows: [
        ["The hook", "The single most surprising thing said", "20–40 seconds"],
        ["The answer", "A clear question with a clear answer", "45–90 seconds"],
        ["The story", "A short anecdote with a beginning and an end", "60–120 seconds"],
        ["The disagreement", "A moment of genuine pushback", "30–60 seconds"],
        ["The practical", "A concrete 'here is how you do it'", "45–90 seconds"],
        ["The one-liner", "A quotable sentence that works alone", "10–20 seconds"],
      ],
    },
    {
      t: "p",
      text: "Six passes over the same transcript produce six genuinely different posts. Six passes with no criterion produce three versions of the best moment and a lot of hesitation.",
    },
    {
      t: "h2",
      id: "vary-length",
      text: "Vary the length on purpose",
    },
    {
      t: "p",
      text: "A feed of six clips all running thirty-two seconds looks manufactured, because it is. Length should follow the moment — and the resulting variety is itself a signal that a person chose these rather than a script.",
    },
    {
      t: "p",
      text: "This is worth resisting your tooling over. If a tool targets a fixed duration, a ninety-second answer gets truncated into a confusing forty-five-second one. Let the complete thought set the boundary.",
    },
    { t: "clips", heading: "A mix of lengths from the same source material" },
    {
      t: "h2",
      id: "scheduling-the-set",
      text: "Scheduling a set without burning it",
    },
    {
      t: "p",
      text: "Publishing all six clips in the week the episode drops is the default and it is wasteful. The episode is newest then, so the clips compete with the episode and with each other.",
    },
    {
      t: "steps",
      items: [
        {
          title: "Week one: the hook and the answer",
          body: "The two strongest clips, posted while the episode is current and pointing at it.",
        },
        {
          title: "Week two: the story",
          body: "Longer, lower urgency, works fine detached from the release.",
        },
        {
          title: "Week three: the disagreement or the practical",
          body: "Whichever is stronger. These age well because they are about the subject, not the episode.",
        },
        {
          title: "Hold the rest",
          body: "A reserve of two or three banked clips is what covers the week you record nothing. That is the real value of a generous first pass.",
        },
      ],
    },
    {
      t: "h2",
      id: "when-to-stop",
      text: "Knowing when an episode is finished",
    },
    {
      t: "p",
      text: "There is a point where extracting another clip costs more attention than the clip is worth. Two signals mark it: you start considering moments you would not have chosen first, and you start needing to explain in the post copy what the clip is about. The second one is decisive — if the caption has to do the clip's job, the clip is not working.",
    },
    {
      t: "p",
      text: "Stopping early is cheap. A strong three-clip episode beats a padded eight-clip one, and the material you left behind is still there if the subject becomes relevant later.",
    },
  ],
  related: [
    {
      label: "How to make podcast clips",
      href: "/blog/how-to-make-podcast-clips",
      description: "Choosing and cutting individual clips well.",
    },
    {
      label: "Podcast clip maker",
      href: "/podcast-clip-maker",
      description: "The workflow for interview and conversation footage.",
    },
    {
      label: "Repurposing calculator",
      href: "/tools/video-repurposing-calculator",
      description: "Estimate output across a publishing schedule.",
    },
  ],
};

export const convertInterviewsIntoShortVideos: Article = {
  slug: "convert-interviews-into-short-videos",
  title: "How to Convert Interviews Into Short Videos",
  description:
    "Two-speaker footage has problems monologue does not: crosstalk, framing and attribution. How to handle each when cutting interviews into short video.",
  category: "Guide",
  published: "2026-12-01T09:00:00+00:00",
  updated: "2026-12-01T09:00:00+00:00",
  readingMinutes: 7,
  takeaways: [
    "Crosstalk is the main technical enemy of interview clipping; fix it at the recording stage.",
    "Decide the framing approach per clip: follow the speaker, or split the frame.",
    "Make it obvious who is talking — viewers arriving cold do not know your guest.",
    "An interview clip usually needs the question; a panel clip usually needs a name.",
  ],
  body: [
    {
      t: "p",
      text: "Interviews are the best raw material for short-form video and the fiddliest to cut. The format supplies context for free, but two or more people in a frame create three problems a solo recording never has: who is speaking, where the camera should be, and what happens when they talk at once.",
    },
    {
      t: "h2",
      id: "crosstalk",
      text: "Crosstalk is the real technical problem",
    },
    {
      t: "p",
      text: "When two people speak simultaneously, automatic transcription degrades sharply, and everything downstream depends on the transcript — caption accuracy, cut point placement, and any software attempt to find moments. Crosstalk is therefore not a minor audio blemish; it is the thing most likely to make a clip unusable.",
    },
    {
      t: "p",
      text: "It is also almost entirely fixable before you record. Separate microphones per speaker, separate tracks where the setup allows, and one sentence of direction at the start of the session about letting each other finish. None of this costs money and all of it compounds across every clip you ever cut from that recording.",
    },
    {
      t: "callout",
      tone: "warning",
      title: "What cannot be fixed afterwards",
      text: "Two voices on one mono track cannot be separated reliably. If the recording is already made and the crosstalk is heavy, the realistic options are to pick passages where only one person is speaking, or to accept rough captions and correct them by hand. Plan for the first.",
    },
    {
      t: "h2",
      id: "framing",
      text: "Framing: follow the speaker or split the frame",
    },
    {
      t: "p",
      text: "A wide two-shot cropped to vertical puts both people half out of frame. There are two workable answers and they suit different conversations.",
    },
    {
      t: "table",
      caption: "Two approaches to framing a two-speaker clip vertically",
      columns: ["Approach", "Works when", "Breaks when"],
      rows: [
        [
          "Follow the active speaker",
          "Turns are clean and reasonably long",
          "Rapid back-and-forth — the frame jumps distractingly",
        ],
        [
          "Split the frame, both visible",
          "Rapid exchange, or reaction matters",
          "Long monologue answers — half the frame is a listening face",
        ],
        [
          "Hold the wide shot, letterboxed",
          "Body language or a physical demo matters",
          "Almost always on a full-screen vertical feed",
        ],
      ],
    },
    {
      t: "p",
      text: "The practical rule: if the clip is one person answering at length, follow the speaker. If it is an exchange, split the frame. Decide per clip rather than setting one rule for the whole episode.",
    },
    {
      t: "h2",
      id: "attribution",
      text: "Make it obvious who is talking",
    },
    {
      t: "p",
      text: "You know who your guest is. The person who just landed on the clip does not, and a confident claim from an unidentified stranger carries no weight at all. This is the most common thing missing from otherwise well-made interview clips.",
    },
    {
      t: "ul",
      items: [
        "Put the guest's name on screen in the first few seconds, not only in the post copy — the post copy is often collapsed.",
        "Include the role or the reason they are worth listening to, in three or four words. 'Former head of X' does more than a full job title.",
        "If the host asks the question on camera, that alone establishes the dynamic and often removes the need for a label.",
        "Keep name text out of the bottom third, where platform interfaces draw captions and account names over it.",
      ],
    },
    {
      t: "h2",
      id: "choosing-exchanges",
      text: "Choosing exchanges rather than answers",
    },
    {
      t: "p",
      text: "The instinct is to clip the guest's best answer. Often the better clip is the exchange around it — the question, a short pushback, and then the answer. The exchange carries tension that an answer alone does not, and tension is what keeps someone watching past three seconds.",
    },
    {
      t: "p",
      text: "This is also where interview footage beats every other format. A disagreement conducted politely between two people who respect each other is rare and genuinely engaging, and it only exists in conversation.",
    },
    { t: "clips", heading: "Interview clips with two speakers" },
    {
      t: "h2",
      id: "panels",
      text: "Panels are harder, and worth lowering expectations for",
    },
    {
      t: "p",
      text: "Three or four people on a stage multiplies every problem above. Attribution becomes essential rather than helpful, framing rarely works without a split, and crosstalk is near-continuous. Panel recordings typically yield fewer clips per minute than a two-person conversation of the same length.",
    },
    {
      t: "p",
      text: "The reliable exception is the single uninterrupted answer: a moderator asks something, one panellist talks for ninety seconds, nobody else speaks. Those clip cleanly. Go looking for them specifically rather than hoping the whole panel will yield evenly.",
    },
  ],
  related: [
    {
      label: "Podcast clip maker",
      href: "/podcast-clip-maker",
      description: "Built around conversation and interview footage.",
    },
    {
      label: "How to make podcast clips",
      href: "/blog/how-to-make-podcast-clips",
      description: "The wider method for conversation recordings.",
    },
    {
      label: "AI clip generator",
      href: "/ai-clip-generator",
      description: "How automatic selection handles multi-speaker audio.",
    },
  ],
};
