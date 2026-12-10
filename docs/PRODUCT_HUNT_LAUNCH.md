# Product Hunt launch — ZYBBLE (launch ID 1352667)

Suggested values for every field of the launch, written from the site's own copy so that the listing and zybble.com say the same thing.

**This file was drafted without access to the launch.** Product Hunt could not be reached from the session it was written in, so nothing here reflects what is already filled in. Compare each suggestion with the launch in the editor before pasting.

Field limits and rules are from Product Hunt's help centre articles "4. Build your product page" and "3. Set your goals and pick your launch date" (both dated 1 November 2026).

## 1. Required fields

The launch cannot be scheduled until all of these are done.

### Product link

```
https://zybble.com
```

Use the plain address. Product Hunt's guide says to skip link shorteners, and tracked links such as UTM tags are reported to be rejected.

### Name

```
ZYBBLE
```

### Tagline (60 characters maximum)

Recommended, 44 characters:

```
Turn long videos into short, captioned clips
```

Alternatives:

- `Long video in, short captioned clips out` (40)
- `Turn podcasts and webinars into short clips` (43)
- `Turn long recordings into ready-to-post clips` (45)

### Description (500 characters maximum; the first 250 are shown)

```
Zybble turns podcasts, interviews, webinars and other long recordings into short, captioned clips. It finds the moments that stand on their own, reframes them for a phone, and gives you MP4, SRT and VTT files to post anywhere. You choose how many clips, how long, the aspect ratio and the caption style, and you can add a short prompt saying what to look for. One-time credit packs from $9, no subscription, and Zybble never posts on your behalf.
```

### Logo

`public/images/zybble-logo.png` — 1600 × 1600 PNG, 155 KB, inside the 2 MB limit. Product Hunt recommends 240 × 240.

The disc is white and the area outside it is transparent. On a white background the disc edge will not show and the mark reads as the black glyph; on a dark background the disc shows. That is the artwork as supplied.

### Gallery images (at least 1 required; 3 or more recommended; 1270 × 760)

**Missing, and the largest gap.** The gallery should show the product in use. Three frames would cover it:

1. The upload screen with the settings panel: clip count, shortest and longest clip, aspect ratio, reframing, caption style, language and prompt.
2. The clips from a finished job.
3. One clip open, with its downloads: MP4, poster image, SRT and VTT.

The first two are behind sign-in (`/dashboard/projects/new`, `/dashboard/clips`, `/dashboard/generations`), so they have to come from a real account with a real job. The marketing mockups on the home page are illustrations, not the product. The sample clips on `/examples` are real output and can be one frame.

### Launch tags (up to 3)

1. **Artificial Intelligence**
2. **Social Media**
3. The closest video tag in the editor's picker.

The first two are on Product Hunt's tags page. The tags page only lists the first part of the alphabet, so the video tag could not be confirmed: search the picker for "video", "video editing" or "content creation" and take the closest.

### Your role

```
I made this
```

Sign in with a personal account, not a company or brand account.

## 2. Recommended fields

These are optional, but Product Hunt's guide says launches that complete them make a much stronger first impression.

### Pricing

```
Paid
```

The site's own comparison copy says Zybble has no trial and the smallest pack is $9 for 100 credits. See section 4 before you set this.

### First comment (5,000 characters maximum; the first 800 are shown)

Replace the square-bracketed parts with your own words. The rest is drawn from the About and Features pages.

```
Hi Product Hunt — I'm [your name], and I built ZYBBLE.

[One or two sentences on why you built it. The site's version: an hour of conversation contains a handful of moments that would stand on their own as short videos, but finding them means watching the whole hour, cropping each one to a vertical frame, captioning it and exporting it. The backlog grows faster than anyone can cut it down.]

ZYBBLE does that pass. You upload a long recording — a podcast, an interview, a webinar, a panel, a course lecture, a livestream replay — and it returns a set of short, captioned clips.

What it does:

- Finds the moments that stand on their own: a story with a punchline, a clear claim, an answer that does not need the question.
- Reframes each one for a phone (9:16, 1:1, 4:5 or the original 16:9) instead of shrinking the whole frame.
- Burns in captions, and returns the same text as SRT and VTT.
- Gives you an MP4, a poster image and the caption files for every clip. Then it stops.

What you control before a job: how many clips (1 to 20), how short or long they can be, the aspect ratio, the framing, the caption style, the language, and a prompt of up to 500 characters saying what to look for.

Why it is built this way:

- One-time credit packs from $9, no subscription, and credits do not expire.
- You pay by the minute, not by the clip: one credit for each started minute of the source, or the total minutes of the clips if that is more. Asking for more clips from the same recording usually costs the same.
- No publishing, no scheduling and no access to your social accounts. Zybble never posts for you.

It is for people with long recordings where people talk. It is not a timeline editor, and it will not find highlights in music videos or silent footage, because there is no speech to read.

I would like to hear from you: when you get clips back from a tool like this, what is the first thing you check? And which setting do you wish you could control that is not here?

Thanks for taking a look. [Add your offer here if you have one.]
```

Ask for feedback, never for upvotes. Product Hunt says asking for upvotes breaks its rules.

### Makers

Your Product Hunt username, plus anyone else who built it. Co-makers need their own personal accounts before launch day.

### Shoutouts (typically 3)

Each shoutout is a public review of 20 to 2,000 characters, so write these yourself. The tools the repository shows Zybble is built on:

| Tool | What it is used for |
| --- | --- |
| Next.js | The whole site and dashboard, App Router, 113 static pages |
| Supabase | Sign-in and the database |
| Tailwind CSS | Styling |
| Dodo Payments | Checkout for the credit packs |
| Resend | Contact notifications, receipts and generation updates |
| Vercel | Hosting and preview checks |
| ClipSDK | Video processing |
| Web3Forms | The public contact form |

### Video (optional, recommended)

**Missing.** A 60 to 90 second screen recording is enough: upload, choose settings, get clips, download. Add it as a public or unlisted YouTube or Loom link, in full. Private videos will not load.

### Interactive demo (optional)

None. Arcade, Storylane, Hexus, Supademo, Layerpath and ScreenSpace are free for Product Hunt launches.

### Promo code (optional)

The app has no discount code: `/api/checkout` takes only a pack name and the price comes from a server-side catalogue. A promo would need a Dodo discount or a new code path, so leave this empty unless one is added. Offer text is limited to 25 characters and the code to 15.

### Company info (optional)

No X handle is set in `src/content/site.ts`, so leave it empty unless you have one. Not open source. Leave the accelerator field empty unless it is true.

## 3. Launch date

- You can schedule from tomorrow up to 30 days ahead: **10 December 2026 to 8 January 2027**.
- The launch goes live at **12:01 AM Pacific** and runs to midnight Pacific. In December that is 08:01 UTC, or **13:31 in Pune**, so the first hours fall in your afternoon and evening.
- Product Hunt says there is no best weekday. Weekdays bring more traffic and more competition; weekends are quieter. Pick a day you can be present for the first hours and when your audience is online.

Candidates that avoid the holiday weeks:

| Date | Day |
| --- | --- |
| 15 December 2026 | Tuesday |
| 16 December 2026 | Wednesday |
| 17 December 2026 | Thursday |
| 5 January 2027 | Tuesday |
| 6 January 2027 | Wednesday |
| 7 January 2027 | Thursday |

Which dates are open, and whether the launch already has one, can only be seen in the editor.

If the launch is not finished, save it as a draft rather than scheduling it. Scheduled launches are reviewed before they go live, and incomplete ones can be removed.

## 4. Before you schedule

Product Hunt's own checklist starts with "Product works in production, signup included". These are the things to confirm, with what the repository says about each.

1. **Run one real job in production.** Sign up, buy the $9 pack, upload a recording, get clips, download them. Everything in the listing assumes this works.
2. **Payments.** `/api/checkout` answers 503 `not_configured` until `DODO_PRODUCT_STARTER`, `DODO_PRODUCT_CREATOR` and `DODO_PRODUCT_STUDIO` are set, and go-live needs `DODO_PAYMENTS_ENVIRONMENT=live_mode` with live keys (DEPLOYMENT.md, sections 4.6 and 4.7).
3. **Migration `0020_credit_accounts_select_own.sql`.** Until it is applied, a user's credit balance is invisible to them (DEPLOYMENT.md, section 1.7).
4. **Contact form.** Send a test message through `/contact` and confirm it reaches the inbox.
5. **"Start Creating Free".** The hero button and the closing call to action both say this and link to `/signup` (or `/dashboard` for a visitor who is already signed in). The site's comparison copy says there is no trial. Product Hunt visitors will arrive expecting something free. Either the button or the pricing has to change before launch.
6. **Background worker.** The queue is drained by the app itself after a request queues work, and by the GitHub Actions schedule as a backstop. Confirm in production that a job reaches "Completed" without anyone running the workflow by hand.
7. **Gallery, video and first comment** are in place.

## 5. What could not be checked

- What the launch already has filled in, and what it is missing.
- Whether a date is set and which dates are open.
- The state of payments, the migration and the contact form in production.
- Whether there is a free option that the repository does not describe.
