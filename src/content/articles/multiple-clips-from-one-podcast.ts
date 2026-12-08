import type { Article } from "./types";

const article: Article = {
  slug: "multiple-clips-from-one-podcast",
  title: "Multiple Clips From One Podcast: A Batch Plan",
  description:
    "How to plan, request, sort and schedule a batch of clips from a single podcast episode, with a table of how many to ask for and what it costs.",
  category: "Guide",
  lede: "One episode can fill a week of posts — if you treat it as a batch rather than a series of individual clips. Here is the arithmetic and the workflow.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 8,
  body: [
    {
      type: "p",
      text: "The most common way people use a clip generator is one clip at a time: upload, look, post, repeat. It works, and it is slow. A better approach is to treat each episode as a batch. The recording is already there, the cost is set by its length, and for a standard source the marginal cost of asking for twelve clips instead of four is a few more minutes of watching.",
    },
    {
      type: "takeaways",
      items: [
        "Request more clips than the deliverable. The cost follows the source length, or the total length of the clips when that is more.",
        "Run the episode the day it is published, while you still remember what was good.",
        "Sort the results into keep, spare and reject — and hold the spares for a week that goes wrong.",
        "Use one prompt and one length range for every episode of a show, so the sets are comparable.",
        "Credits do not expire, so a batch that outlasts the week is not wasted.",
      ],
    },
    {
      type: "h2",
      id: "arithmetic",
      text: "The arithmetic",
    },
    {
      type: "p",
      text: "Credits are counted on the source: one for each started minute, rounded up, with a minimum of one. A job is charged the greater of its source minutes and the total minutes of the clips it returns. The number of clips is a ceiling. So a 42-minute episode costs 42 credits whether you ask for three clips or twenty, because twenty clips of up to 90 seconds add up to at most 30 minutes; a ten-minute episode asked for twenty 60-second clips would cost 20.",
    },
    {
      type: "table",
      caption: "How many clips to request, by episode length",
      columns: ["Episode length", "Credits", "Request", "Expect to keep", "Typical cost"],
      rows: [
        ["20 minutes", "20", "6 to 8", "2 to 4", "$9 for 100 credits, about a fifth of the pack"],
        ["45 minutes", "45", "10 to 12", "4 to 6", "About half a Starter pack"],
        ["60 minutes", "60", "12 to 15", "5 to 8", "About three fifths of a Starter pack"],
        ["90 minutes", "90", "15 to 20", "6 to 10", "Nearly a whole Starter pack"],
      ],
    },
    {
      type: "p",
      text: "“Expect to keep” is a rough guide, not a promise. A dense, unscripted conversation yields more than a scripted monologue. The useful point is that for a standard source the cost of asking for more is zero, because the clips in this table could add up to no more than the episode, so the only question is how much reviewing you are willing to do. See [pricing](/pricing) for the packs and the [repurposing calculator](/tools/video-repurposing-calculator) for a schedule-based estimate.",
    },
    {
      type: "h2",
      id: "before-the-run",
      text: "Before the run",
    },
    {
      type: "ol",
      items: [
        "**Pick the episode deliberately.** The best candidates are unscripted, specific and have at least one disagreement in them.",
        "**Decide the frame from the camera setup, not from habit.** Two people close together: 9:16 with auto reframing. Wide shot or separate cameras: 4:5, 1:1 or 16:9.",
        "**Write one prompt and reuse it.** “Find stories with a clear ending, strong opinions, and answers that restate the question. Skip introductions, housekeeping and sponsor reads.” The same prompt every week makes the sets comparable.",
        "**Set a length range and keep it.** 20 to 60 seconds suits most shows. Changing it every week makes it impossible to tell whether the prompt or the range made the difference.",
        "**Ask for the upper end of the range in the table above.** You can always discard.",
      ],
    },
    {
      type: "h2",
      id: "sorting",
      text: "Sorting the results",
    },
    {
      type: "p",
      text: "Reviewing a batch is a different skill from reviewing one clip. You are not judging each clip in isolation; you are building a set. Watch each clip once, apply the stranger test, and sort into three piles.",
    },
    {
      type: "table",
      caption: "Three piles",
      columns: ["Pile", "What goes in it", "What happens to it"],
      rows: [
        ["Keep", "Passes the stranger test, captions are right, frame is clean", "Scheduled this week"],
        ["Spare", "Good, but not this week's best", "Held for a quiet week or a gap"],
        ["Reject", "Ends early, needs context, bad frame, wrong moment", "Deleted — or kept only if it is close"],
      ],
    },
    {
      type: "p",
      text: "The spare pile is what makes a publishing rhythm survive a bad week. Three posts a week with two spares in hand means a holiday does not become silence.",
    },
    {
      type: "callout",
      title: "Do not fix a reject with a new caption",
      text: "If a clip fails because it ends early or needs context, the fault is in the cut. A different caption style changes nothing. If several clips fail the same way, change the settings and run a second pass — that is a new job, charged as one, and it is cheaper than it sounds because you already know what the episode contains.",
    },
    {
      type: "h2",
      id: "week",
      text: "Turning a batch into a week",
    },
    {
      type: "p",
      text: "A batch of five or six keepers is a week of posts at three a week, with a spare. Spread them rather than posting them all at once: a clip a day for five days reads as a rhythm, and five clips on one day reads as a dump.",
    },
    {
      type: "table",
      caption: "One possible week from a single episode",
      columns: ["Day", "Clip", "Post text"],
      rows: [
        ["Monday", "The framing clip: why the topic matters", "One sentence on the problem the episode is about"],
        ["Wednesday", "The story", "The first line of the story, as a hook"],
        ["Friday", "The tactical answer", "The question it answers"],
        ["Spare", "The disagreement or the turn", "Held for a gap"],
      ],
    },
    {
      type: "p",
      text: "Write the post text yourself. Zybble does not write it, and it should not: the line that makes someone stop is a human line. One sentence per clip is enough.",
    },
    {
      type: "h2",
      id: "consistency",
      text: "Keeping a batch consistent",
    },
    {
      type: "p",
      text: "Consistency across episodes comes from consistency in the request. Keep a short note for each show: the prompt, the length range, the ratio, the reframing setting, and the caption style. When a set is better than usual, you can see what changed. When it is worse, you can go back.",
    },
    {
      type: "ul",
      items: [
        "One caption style per show. Changing it every episode makes the feed look like it came from five different accounts.",
        "One ratio per destination. 9:16 for short-form; if you also post a feed version, that is a second job at 4:5.",
        "One prompt, edited rather than rewritten. Add a line when a type of moment keeps slipping through.",
        "Name files consistently: show, episode, clip number, date. Six months later, that naming is the difference between finding a clip and re-running the episode.",
      ],
    },
    {
      type: "h2",
      id: "back-catalogue",
      text: "The back catalogue",
    },
    {
      type: "p",
      text: "If you have a hundred episodes, you have a hundred batches. The cost is the same per minute of source whether the episode is from this week or three years ago. The oldest episodes are often the best source: they are finished, they are specific, and nobody has cut them. Ten hours of back catalogue is 600 credits — one Studio pack at $39 — and credits do not expire, so a batch can be spread over months.",
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "[How to make podcast clips](/blog/how-to-make-podcast-clips) covers the moment types and the frame decisions in more depth. For a webinar rather than a podcast, see [how to repurpose webinars](/blog/how-to-repurpose-webinars). And for the cost side, the [cost guide](/blog/ai-video-repurposing-cost-guide) compares one-time packs with monthly subscriptions using current prices.",
    },
  ],
  faqs: [
    {
      question: "Does asking for more clips cost more?",
      answer:
        "For a standard source, no. Credits are one per started minute of the source video, and a job is charged the greater of its source minutes and the total minutes of its clips — so the number of clips you request only changes the cost when the clips add up to more than the source. The only other cost of a larger set is the time you spend reviewing it.",
    },
    {
      question: "How many clips can one job return?",
      answer:
        "Between 1 and 20. The number you choose is a maximum: if the episode contains fewer usable moments, the job returns what it found rather than padding the set.",
    },
    {
      question: "Should I run one long job or several short ones?",
      answer:
        "One job per episode. The source is processed once, and the clips are returned together. Running several jobs on the same episode means several passes and several charges.",
    },
    {
      question: "What if I only get two usable clips from an hour-long episode?",
      answer:
        "The episode is thin, or the request was too narrow. Try a second pass with a wider length range and a prompt that names what you are looking for. If a second pass also returns little, the episode is not a good source — and that is worth knowing before you spend more on it.",
    },
    {
      question: "Can I keep clips from a batch for later?",
      answer:
        "Yes. Download what you want to keep — links are short-lived — and store the files with their SRT or VTT captions. Unused credits stay on the account, and there is no subscription to pause.",
    },
  ],
  related: [
    {
      label: "How to make podcast clips",
      href: "/blog/how-to-make-podcast-clips",
      description: "Which moments to cut, and the settings that suit two speakers.",
    },
    {
      label: "For content creators",
      href: "/for-content-creators",
      description: "A week of posts from one recording, with real numbers.",
    },
    {
      label: "Pricing",
      href: "/pricing",
      description: "The three one-time packs and a planner for working out what you need.",
    },
  ],
};

export default article;
