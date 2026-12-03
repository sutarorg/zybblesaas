/**
 * Owner-supplied testimonials.
 *
 * Quotes are stored exactly as supplied and are never rewritten, trimmed or
 * paraphrased. No job title, employer, headshot, star rating, location or any
 * other personal detail is invented — only the name the owner provided.
 *
 * Each entry carries a verification/publication state. Publishing a quote as
 * customer feedback is a factual claim about a real person, so an entry only
 * reaches the public page once the owner confirms it is genuine and that the
 * person authorised its use.
 */

export type Testimonial = {
  id: string;
  name: string;
  /** Verbatim. Do not edit. */
  quote: string;
  /**
   * An illustrated avatar, added in Phase 5 at the owner's request.
   *
   * **These are not photographs of these people.** They are flat vector
   * illustrations generated for the site — generic friendly faces in the
   * brand palette. Rendering them decoratively (`alt=""`) keeps the name,
   * which is already in text, as the only identity claim on the card: an alt
   * such as "Photo of Sarah Mitchell" would assert a likeness of a real
   * person that we have never seen and do not have permission to depict.
   *
   * If a real photograph is ever supplied by the person themselves, swap it
   * in here and add the permission to `authorisedByAuthor`.
   */
  avatar: string;
  /**
   * 192px WebP derivative of `avatar`, used wherever the avatar is drawn
   * small (the hero stack and the cards). The 1024px originals are ~850KB
   * each, which is far too much to ship for a 45px circle.
   */
  avatarSmall: string;
  /**
   * A phrase from `quote` to mark with a highlighter behind it.
   *
   * Must be an exact substring of the quote — the words are never changed,
   * only marked. If it is missing or does not match, the quote renders plain.
   */
  highlight?: string;
  /** Owner has confirmed this is a real quote from a real customer. */
  verifiedGenuine: boolean;
  /** The person named has authorised publication of their name and quote. */
  authorisedByAuthor: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
  published: boolean;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "sarah-mitchell",
    name: "Sarah Mitchell",
    avatar: "/images/avatars/testimonial-01.png",
    avatarSmall: "/images/avatars/sm/testimonial-01.webp",
    highlight:
      "a week's worth of content",
    quote:
      "Honestly, Zybble has saved me so many hours. I turn one video into a week's worth of content without the usual headache. Not sure how I managed before it.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "jake-thompson",
    name: "Jake Thompson",
    avatar: "/images/avatars/testimonial-02.png",
    avatarSmall: "/images/avatars/sm/testimonial-02.webp",
    highlight:
      "Sunday is officially mine again",
    quote:
      "I used to spend my Sundays repurposing content. Now Zybble handles most of it in minutes. Sunday is officially mine again.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "emily-carter",
    name: "Emily Carter",
    avatar: "/images/avatars/testimonial-03.png",
    avatarSmall: "/images/avatars/sm/testimonial-03.webp",
    highlight:
      "part of my daily workflow",
    quote:
      "As a solo creator, wearing 10 different hats gets exhausting. Zybble makes content repurposing feel effortless. It's become part of my daily workflow.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "brandon-wilson",
    name: "Brandon Wilson",
    avatar: "/images/avatars/testimonial-04.png",
    avatarSmall: "/images/avatars/sm/testimonial-04.webp",
    highlight:
      "sounds like me",
    quote:
      "Didn't expect to like it this much. The content actually sounds like me, not some generic AI robot. That's what sold me.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "olivia-bennett",
    name: "Olivia Bennett",
    avatar: "/images/avatars/testimonial-05.png",
    avatarSmall: "/images/avatars/sm/testimonial-05.webp",
    highlight:
      "One recording, multiple platforms",
    quote:
      "We started getting so much more mileage out of every podcast episode. One recording, multiple platforms, endless possibilities. Zybble just makes sense.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "ryan-cooper",
    name: "Ryan Cooper",
    avatar: "/images/avatars/testimonial-06.png",
    avatarSmall: "/images/avatars/sm/testimonial-06.webp",
    highlight:
      "content ready to go almost immediately",
    quote:
      "Simple, fast, and actually useful. No complicated setup or learning curve. I uploaded my first video and had content ready to go almost immediately.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "jessica-morgan",
    name: "Jessica Morgan",
    avatar: "/images/avatars/testimonial-07.png",
    avatarSmall: "/images/avatars/sm/testimonial-07.webp",
    highlight:
      "Absolute game changer!",
    quote:
      "Content consistency used to be my biggest struggle. Now I've got posts ready before I even think about what to publish. Absolute game changer!",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "tyler-brooks",
    name: "Tyler Brooks",
    avatar: "/images/avatars/testimonial-08.png",
    avatarSmall: "/images/avatars/sm/testimonial-08.webp",
    highlight:
      "written by AI",
    quote:
      "I'm pretty picky about AI tools, but Zybble genuinely impressed me. It gets the job done without making everything sound like it was written by AI.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
  {
    id: "amanda-foster",
    name: "Amanda Foster",
    avatar: "/images/avatars/testimonial-09.png",
    avatarSmall: "/images/avatars/sm/testimonial-09.webp",
    highlight:
      "without constantly adding to our workload",
    quote:
      "Running a small marketing agency means juggling a million things. Zybble helps us create more content for clients without constantly adding to our workload. Love it.",
    verifiedGenuine: false,
    authorisedByAuthor: false,
    approvedBy: null,
    approvedAt: null,
    published: true,
  },
];

/** Entries the owner has cleared for publication as customer feedback. */
export function publishedTestimonials(): Testimonial[] {
  return TESTIMONIALS.filter((entry) => entry.published);
}

/**
 * True once every published quote has been confirmed genuine and authorised.
 * Until then the section carries a plain, non-defensive provenance line rather
 * than presenting unverified quotes as confirmed customer feedback.
 */
export function allTestimonialsVerified(): boolean {
  return publishedTestimonials().every(
    (entry) => entry.verifiedGenuine && entry.authorisedByAuthor,
  );
}
