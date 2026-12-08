export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

/**
 * Answers are written to remove friction by being specific and honest.
 * Where a detail depends on the processing backend that lands in a later
 * phase, the answer says where the number is shown instead of inventing one.
 */
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "what-is-zybble",
    question: "What does Zybble actually do?",
    answer:
      "You upload one long recording — a podcast episode, an interview, a webinar, a talk — and Zybble works through it to find the moments worth cutting out. It turns those into short, vertical clips with captions, and you preview and download the ones you want. It is a repurposing tool, not a full video editor and not a social scheduler.",
  },
  {
    id: "supported-videos",
    question: "What kind of videos can I upload?",
    answer:
      "Long-form, speech-led video works best: podcasts, interviews, webinars, panels, course recordings, livestream replays and video essays. Clear audio with one or more people talking gives the strongest results. Music videos, silent footage and heavily edited montages have far less for highlight detection to work with. The upload screen lists the file types and size limits that apply to your account.",
  },
  {
    id: "credit-calculation",
    question: "How are credits calculated?",
    answer:
      "Credits are deducted for processing. A job costs the greater of one credit for each started minute of the video you upload and the total minutes of the clips it returns; for a standard source the number of clips only matters when the clips add up to more than the source. Every pack includes the same features, so credits are never spent unlocking functionality. Zybble shows the estimated credit cost of a job before you confirm it, so you can see what a generation will use.",
  },
  {
    id: "clip-generation",
    question: "How many clips will I get from one video?",
    answer:
      "It depends on the recording. A dense hour-long interview contains far more usable moments than a twenty-minute monologue, so Zybble does not promise a fixed number. You choose how many clips to generate, review what comes back, and keep the ones that are worth posting.",
  },
  {
    id: "caption-customisation",
    question: "Can I change how the captions look?",
    answer:
      "Yes, within the caption options Zybble supports. Captions are generated automatically from the speech in your video, and you can adjust the supported styling before you export. The caption editor shows exactly which options are available for your clip — anything not listed there is not supported yet.",
  },
  {
    id: "downloads",
    question: "How do I get my clips out of Zybble?",
    answer:
      "Preview a clip, then download it as an MP4. Caption sidecar files in SRT and VTT are available for export where the clip supports them. Zybble does not publish or schedule anything on your behalf — the files are yours to upload wherever you want.",
  },
  {
    id: "credit-validity",
    question: "Do credits expire?",
    answer:
      "Credits belong to your account and are not tied to a monthly cycle, so an unused balance does not disappear at the end of a month. Any validity period that does apply is stated in the Terms and shown on your billing screen before you buy, not buried in an email afterwards.",
  },
  {
    id: "failed-generations",
    question: "What happens if a generation fails?",
    answer:
      "If a job fails because something went wrong on our side, you should not pay for it. Credits consumed by a failed generation are returned to your balance, and if that does not happen automatically, contact support with the job and we will put it right.",
  },
  {
    id: "one-time-purchase",
    question: "Is this really a one-time purchase?",
    answer:
      "Yes. There is no monthly subscription, no annual plan and no automatic renewal. You buy a credit pack once, the credits land in your account, and nothing is charged again unless you choose to buy another pack.",
  },
  {
    id: "refunds",
    question: "What is your refund policy?",
    answer:
      "Credits are delivered immediately and are consumed by processing, so Zybble does not offer discretionary refunds once a pack has been purchased. That policy does not override the refund rights you have under consumer law where you live, and it does not cover duplicate charges, billing errors or credits lost to a fault on our side. The Refund Policy page sets out the detail.",
  },
  {
    id: "privacy-and-storage",
    question: "What happens to the videos I upload?",
    answer:
      "Your uploads are used to produce your clips. They are not sold, and they are not used to train models that serve other customers. Files are stored only as long as needed to run the service and to let you download your results, and you can delete a project and its files from your account. The Privacy Policy explains what is stored, for how long and who processes it.",
  },
];

/**
 * The six questions the homepage shows. The full list stays on /pricing,
 * /how-it-works and the Help Center; the homepage answers the ones a first
 * visit actually asks and points at the contact form for the rest.
 */
export const HOME_FAQ_IDS = [
  "what-is-zybble",
  "supported-videos",
  "credit-calculation",
  "clip-generation",
  "downloads",
  "one-time-purchase",
] as const;

export function homeFaqItems(): FaqItem[] {
  return HOME_FAQ_IDS.map((id) => {
    const item = FAQ_ITEMS.find((entry) => entry.id === id);
    if (!item) throw new Error(`Unknown FAQ id: ${id}`);
    return item;
  });
}
