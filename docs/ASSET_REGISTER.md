# Asset Register

Every binary asset in `public/`, where it came from, and its rights status.

**Two groups need owner action before this site goes to production.** They are
marked ⚠️ and summarised at the bottom.

---

## 1. Sample videos ⚠️ rights clearance required

Supplied by the owner via Google Drive in two batches — four in Phase 1, six in
Phase 5. All ten were downloaded, probed with `ffprobe` and confirmed to be
**real, playable H.264 / AAC MP4 files**. No Drive HTML viewer page is used as
a video source anywhere; the files are served as static assets from
`public/videos/`.

| File | Source Drive ID | Original filename | Duration | Dimensions | Size | Codecs |
| --- | --- | --- | --- | --- | --- | --- |
| `zybble-sample-01.mp4` | `1Nl93K_1c9LAVJTffkrhXlUBZrtMo-agO` | `vidssave.com Theo Von Was FIENDING 480P.mp4` | 36.23 s | 480 × 854 | 2.47 MB | h264 / aac, 30 fps |
| `zybble-sample-02.mp4` | `1Bp6v8WgRBbluqpO_TahbhtYeuTbnpu7i` | `vidssave.com Mike Tyson Made Theo Von Say It 480P.mp4` | 57.73 s | 480 × 854 | 4.48 MB | h264 / aac, 30 fps |
| `zybble-sample-03.mp4` | `1DJa_LqnGnCLAK1Trb5ws257vMqGQHJ-O` | `vidssave.com Theo Von Has No Chill 480P.mp4` | 38.71 s | 480 × 854 | 2.51 MB | h264 / aac, 23.95 fps |
| `zybble-sample-04.mp4` | `117kzRSe5fs3y2zcDoqQU7ura4TpnNbyb` | `vidssave.com Theo Von Got Called Out 480P.mp4` | 15.23 s | 480 × 854 | 1.19 MB | h264 / aac, 30 fps |
| `zybble-sample-05.mp4` | `1piDb4uiNtjL9rB8IbiMBydcT0JTO1WTD` | `english subtitle (24).mp4` | 21.53 s | 576 × 1024 | 2.52 MB | h264 / aac |
| `zybble-sample-06.mp4` | `1NI8GieuMwCRJhB2RW3P9ziDnRMGsoSjX` | `english subtitle (5).mp4` | 17.24 s | 576 × 1024 | 1.49 MB | h264 / aac |
| `zybble-sample-07.mp4` | `1_sKUiQK6aburXl8N3bigM5-iPirLuo4I` | `english subtitle (67).mp4` | 26.58 s | 576 × 1024 | 3.19 MB | h264 / aac |
| `zybble-sample-08.mp4` | `1cKgy1yPSgl7S_TBQtjaRaE7RGGtnKvCZ` | `english subtitle (60).mp4` | 30.00 s | 576 × 1024 | 2.95 MB | h264 / aac |
| `zybble-sample-09.mp4` | `1AX_WpOXDGeaIuKMQ-iQ4cC9bCPblqYis` | `english subtitle (80).mp4` | 28.08 s | 576 × 1024 | 4.13 MB | h264 / aac |
| `zybble-sample-10.mp4` | `1ETLa2hJ5HaAf8TipDZ-necjldFrHu-zT` | `english subtitle (38).mp4` | 29.08 s | 576 × 1024 | 2.57 MB | h264 / aac |

Durations shown on the site are these measured container durations floored to
the second, so "duration where verified" is literally true for all ten.

Batch 2 is 576 × 1024; batch 1 is 480 × 854. Both are 9:16 and both are
recorded per clip rather than assumed, because the frames are real and differ.

Original filenames for batch 2 read `english subtitle (n).mp4`, which is how
the owner's downloader named them. They carry burned-in English captions
exactly as the batch 1 files do.

### ⚠️ Rights status — unresolved

These files are third-party podcast footage obtained through a video-downloader
site (`vidssave.com`), featuring identifiable public figures. Two separate
permissions are missing:

1. **Copyright** in the underlying recordings, owned by the podcast producers.
2. **Personality / publicity rights** of the people appearing in them — using a
   recognisable person to illustrate a commercial product implies an
   association.

They are committed and wired up as instructed, but **they must not be published
to a production domain until the owner confirms a licence covering commercial
marketing use, or replaces them with footage Zybble is cleared to show.**

Swapping them is a one-file change: replace the MP4s, re-extract posters, and
update `src/content/clips.ts`. No component changes are required.

---

## 2. Poster frames — real extracted frames

Generated with `ffmpeg` from the sample videos above. **Not** generated artwork,
and not a stylised mock — each is a genuine frame of the file it represents.

| File | Source | Timestamp | Size |
| --- | --- | --- | --- |
| `images/posters/sample-01.jpg` | `zybble-sample-01.mp4` | 21 s | 42 KB |
| `images/posters/sample-02.jpg` | `zybble-sample-02.mp4` | 17 s | 59 KB |
| `images/posters/sample-03.jpg` | `zybble-sample-03.mp4` | 13 s | 37 KB |
| `images/posters/sample-04.jpg` | `zybble-sample-04.mp4` | 13 s | 44 KB |
| `images/posters/sample-05.jpg` | `zybble-sample-05.mp4` | 9.0 s | 40 KB |
| `images/posters/sample-06.jpg` | `zybble-sample-06.mp4` | 7.2 s | 39 KB |
| `images/posters/sample-07.jpg` | `zybble-sample-07.mp4` | 11.2 s | 35 KB |
| `images/posters/sample-08.jpg` | `zybble-sample-08.mp4` | 12.6 s | 66 KB |
| `images/posters/sample-09.jpg` | `zybble-sample-09.mp4` | 11.8 s | 43 KB |
| `images/posters/sample-10.jpg` | `zybble-sample-10.mp4` | 12.2 s | 38 KB |

Timestamps were chosen after reviewing candidate frames across each clip. An
earlier set at 2 s was **replaced**: the frame from `sample-02` carried a racial
slur in the source video's burned-in captions, which is not acceptable on a
marketing page. The chosen frames carry either neutral caption text or none.

Batch 2 frames were taken at 42 % of each clip's duration and reviewed as a
contact sheet before committing. All six carry benign caption text
("BEST THING IN THE WORLD", "RIGHT NOW", "HAVE THEIR BEEN BUMPS IN THE ROAD?",
"YOU WANT TO KNOW SOMETHING?", "YOU CAN ONLY DO YOUR", "HAVING NO DAYS OFF").
Each was cropped to 480 × 854 so the gallery is uniform regardless of the
source's native 576 × 1024.

These posters inherit the same rights status as their source videos.

---

## 3. Generated backdrops — original Zybble artwork

Produced with the AI image generator for this build, converted to WebP
(9.1 MB of PNG → 104 KB total, a 99% reduction). Painterly, abstract,
periwinkle/lavender, deliberately low-contrast so UI panels stay legible on top.

| File | Dimensions | Size | Used by |
| --- | --- | --- | --- |
| `images/backdrops/hero-backdrop.webp` | 1376 × 768 | 15 KB | Homepage hero product frame |
| `images/backdrops/panel-a.webp` | 1200 × 896 | 10 KB | Workflow step 01, feature panel 01 |
| `images/backdrops/panel-b.webp` | 1200 × 896 | 15 KB | Workflow step 02, feature panel 02 |
| `images/backdrops/panel-c.webp` | 1200 × 896 | 18 KB | Workflow step 03, feature panel 03 |
| `images/backdrops/cta-backdrop.webp` | 1264 × 848 | 33 KB | Final CTA panel (all pages) |

**5 images generated, against a session budget of 10.** They recreate the
reference's "scenic backdrop behind a product interface" role with original
Zybble-themed imagery rather than copying the reference's photograph.

All five are decorative: every `<Image>` uses `alt=""` and the surrounding
headings carry the meaning.

### Sample clip frame — generated for the upload preview

| File | Dimensions | Size | Used by |
| --- | --- | --- | --- |
| `images/sample-clip.jpg` | 1600 × 900 | 124 KB | The eight caption preset tiles, the four aspect-ratio tiles and the "Sample clip" panel on `/dashboard/projects/new` |

Produced with the AI image generator for this build: two people at a table
with microphones and a plain wall between them, exactly 16:9 so the widest
clip on offer cuts nothing. The speaker positions the crops are measured from
(`SAMPLE_SPEAKERS` in `src/components/dashboard/upload/sample.ts`) were
measured on this picture.

It replaces a frame taken from third-party footage that was not cleared for
use. The people in it are generated rather than real, and it is shown only as
the stand-in a customer sees before their own video is uploaded — under the
heading "Sample clip", never as a customer, a result or a recording.

### Nothing else was generated

Explicitly **not** produced, per the brief:

- fake product screenshots — the product UI is real React components
- fake customer avatars — no avatar appears anywhere on the site
- fake company logos — the brand strip is gated (§4)
- fake video results — the carousel plays the owner's real files
- fake user statistics — no metric appears anywhere

---

## 4. Brand wordmarks ⚠️ not present, intentionally

No third-party brand asset is in this repository. The seven supplied names are
stored in `src/content/brands.ts` with their exact spellings, each gated behind
four flags:

| Name | relationshipVerified | assetLicensed | approvedBy | published |
| --- | --- | --- | --- | --- |
| `mamaearth` | false | false | null | false |
| `boat` | false | false | null | false |
| `plam` | false | false | null | false |
| `derma` | false | false | null | false |
| `beardo` | false | false | null | false |
| `wow` | false | false | null | false |
| `the man company` | false | false | null | false |

### ⚠️ Owner action required

Publishing a brand name on a marketing site claims a customer, partnership or
endorsement relationship, and reproducing a wordmark needs a trade mark licence.
Neither has been verified. For each brand the owner must:

1. confirm a real, current relationship — set `relationshipVerified: true`
2. obtain the brand's **own** authorised wordmark file, place it under
   `public/images/brands/`, set `assetPath` and `assetLicensed: true`
3. record who signed off in `approvedBy` / `approvedAt`
4. set `published: true`

`<TrustBand />` switches to the monochrome wordmark strip automatically once at
least one entry passes all four. **Wordmarks must never be recreated in type** —
the component renders the licensed file through `next/image` with a
`brightness-0 invert` filter for the monochrome treatment.

Until then the same dark-violet band renders `BUILT_FOR` — the recording formats
Zybble handles. That is a statement about the product, not about who uses it.

---

## 5. Zybble's own mark — supplied by the owner ✅

The owner has supplied the identity three times while it settled. The current
file is what ships.

| File | Source Drive ID | Format | Size |
| --- | --- | --- | --- |
| `images/zybble-logo.png` | `15GX9Shhz8nX8mVT_XtIdLXo6LEB0Fr5L` | PNG, RGBA, 2000 × 2000 | 185 KB |

Artwork: an abstract black letterform on a cream disc, transparent outside the
circle.

### Why no composite this time

The previous mark was cream linework over black shapes — a light-on-dark
design that fragmented into disconnected wedges on a white surface and needed
a dark disc compositing behind it to hold together. **This mark does not have
that problem.** Its shapes are black and its disc is cream, so it is
self-sufficient on every surface it sits on:

- on white, the black letterform carries it (the disc reads as a soft field)
- on the dark admin rail and the violet branding, the cream disc carries it
- on a browser tab of either tone, whichever half is light does the work

Verified by compositing over white, `#171525` and `#6745F5` and rendering at
28 px before committing. It is used **exactly as supplied** — no composite, no
recolour, no redraw.

Derived sizes, all generated from the supplied file, on premultiplied alpha so
the transparent area cannot darken the disc's edge:

| File | Size | Purpose |
| --- | --- | --- |
| `src/app/favicon.ico` | 16 / 32 / 48 / 64 / 96 / 128 / 144 / 192 / 256, each entry a PNG | `/favicon.ico`, which crawlers request by name |
| `src/app/icon.png` | 192 × 192 | `<link rel="icon">`; larger than 48 px and a multiple of 48, which is what Google asks for |
| `src/app/apple-icon.png` | 180 × 180 | apple-touch-icon, on white |

Regenerate all three from `public/images/zybble-logo.png` whenever the mark
changes. Google reads a favicon by URL and caches it, and the URL only changes
when the file does.

No badge or artwork-copy derivatives are kept; the site uses one mark file and
`public/` holds only what it serves.

The `/opengraph-image` card is still generated in code from the brand tokens,
so it cannot drift from the palette.

## 6. Testimonial avatars — AI-generated illustrations ⚠️ not photographs

| Files | Count | Format | Size |
| --- | --- | --- | --- |
| `images/avatars/testimonial-01.png` … `-09.png` | 9 | PNG, 1:1 | 640 KB – 1.1 MB each |

Produced with the AI image generator for this build, at the owner's request, one
per testimonial. Style: flat vector illustration, soft rounded geometry, brand
violet and lavender palette, head and shoulders on a pale circular field.

### ⚠️ These are not photographs of the people named

The nine testimonials carry real names supplied by the owner. Attaching a face
to a real name is an identity claim, so the site is careful about exactly what
it claims:

- **The images are illustrations, not portraits.** They are deliberately
  stylised rather than photorealistic, so nobody reads them as a photograph of
  the person named.
- **They are rendered decoratively** (`alt=""`) in `Testimonials.tsx` and in the
  admin manager. Screen readers therefore never announce "photo of Sarah
  Mitchell". The name stays in text and is the only identity claim on the card.
- **The admin manager records the position** in its standing note and on every
  card, and requires that person's own photograph and permission before an
  avatar can be replaced.

If a real photograph is ever supplied by the person themselves, it replaces the
file at the same path and the consent gate (`authorisedByAuthor`) is set at the
same time.

---

## 7. Auth illustration — removed

The authentication screens were rebuilt from scratch in December 2026 as a
single centred column on the site canvas. There is no illustration, no brand
panel and no image of any kind on `/login`, `/signup`, `/forgot-password`,
`/reset-password`, `/verify-email` or `/auth/callback` — only the logo mark,
type, form controls and icons from `components/ui/Icons.tsx`.

`images/auth-illustration.png` (PNG, 792 x 900, 666 KB) was deleted with the
old two-panel layout. It was original AI-generated Zybble artwork with no
rights blocker, so it can be restored from Git history if a future auth design
wants artwork again.

The site now has 5 generated backdrops (section 3) and 9 testimonial avatars
(section 6): 14 generated images in total.

---

## 8. Fonts

Geist Sans and Geist Mono, OFL-1.1, self-hosted through the `geist` npm package
(v1.9.2). No build-time network fetch and no third-party font host at runtime.

---

## 9. Removed

The `create-next-app` placeholders (`file.svg`, `globe.svg`, `next.svg`,
`vercel.svg`, `window.svg`) were deleted. `public/` contains only assets this
site actually uses.

---

## Summary of blockers

| # | Blocker | Owner action |
| --- | --- | --- |
| 1 | Sample clips are unlicensed third-party footage of identifiable people | Obtain a commercial licence, or replace the ten MP4s and re-extract posters |
| 2 | Seven brand names have no verified relationship and no licensed wordmark | Verify each relationship, licence each wordmark, then flip the flags |
| 3 | Testimonial avatars are illustrations, not photographs of the named people | Either accept the illustrated treatment as final, or obtain each person's own photograph and permission |

None blocks development. All three block production publication.

The owner-supplied logo (§5) is cleared and carries no blocker.
