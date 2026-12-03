# Design Reference Analysis

What was inspected, what was measured, and which structural decisions were
carried into Zybble.

---

## 1. Sources inspected

| Source | What it is | How it was inspected |
| --- | --- | --- |
| Drive `1EyeHxLG…` | `Post-to-all-your-social-accounts-from-one-place-MultiFeed.png`, PNG **1920 × 10115**, 4.46 MB | Downloaded, sliced into 9 horizontal strips with ffmpeg, each read at full resolution |
| Drive `1TEZnTCB…` | `Screenshot 2026-12-01 231903.png`, PNG **1920 × 1080** — the dashboard reference | Downloaded and read at full resolution |
| `https://themultifeed.com/` | The live reference site | HTML fetched (608 KB) and parsed for heading structure and CSS custom properties |

Both Drive files were accessible, so nothing in this document is inferred from a
description. Metadata for both was confirmed through the Drive API before
download, and the downloaded byte counts matched the reported sizes exactly.

---

## 2. Public reference — measured structure

The capture is 1920 px wide. Content sits between roughly x=200 and x=1720, so
the reference container is about **1520 px**. Zybble uses **1200 px** per the
brand spec, which — together with the type and spacing scale — produces the
requested "~90% visual density" relative to the reference. No global zoom or
scale transform is used anywhere.

### Section order in the reference

1. Minimal sticky nav — logo left, 4 centred links, one pill CTA right
2. Centred hero: icon row, two-line headline, two-line supporting copy, one
   primary CTA, a small social-proof row
3. Large product screenshot on a scenic painterly backdrop, rounded, bleeding
   off the bottom of its panel
4. Eyebrow + two-line section heading ("Three steps. / Then you're done for the
   week.")
5. A scrolling platform-chip strip
6. Three equal step cards with alternating media placement
7. Three alternating full-width feature panels (grey text half + scenic image
   half with a floating white UI card)
8. Testimonials — three columns, staggered, with a fade-out mask at the bottom
9. Pricing — eyebrow, two-line heading, monthly/yearly toggle, three cards with
   the middle one badged
10. Split FAQ — heading, support line and CTA on the left, accordion on the right
11. Split final CTA — copy left, scenic image with floating card right
12. Thin footer — brand block left, three link columns right, divider, bottom row

### Recurring devices worth copying (structure, not content)

- **Two-tone headings.** Line one in near-black, line two in a lighter grey at a
  lighter weight. Used for every section heading and the hero.
- **Dash eyebrow.** A small 3 px rule followed by a lowercase label above each
  section heading.
- **Scenic backdrop + floating UI card.** The product is never shown as a bare
  screenshot; it floats on a painterly landscape inside a rounded panel.
- **Alternating media placement** inside the three step cards (image-top,
  text-top, image-top) as well as across the three feature panels.
- **Restraint.** 1 px borders, large radii, very soft shadows, a single accent
  colour, no gradients on type, no glassmorphism.

### Measured proportions (reference → Zybble at ~90%)

| Element | Reference (1920 capture) | Zybble |
| --- | --- | --- |
| Container | ~1520 px | 1200 px |
| Header height | ~100 px | 68 px |
| Hero headline | ~78 px | 60 px (fluid from 34 px) |
| Section heading | ~54 px | 42 px (fluid from 28 px) |
| Body copy | ~21 px | 17 px lede / 15 px body |
| Primary button height | ~50 px | 44 px (md) / 48 px (lg) |
| Card radius | ~20 px | 16 px card / 20 px panel |
| Section spacing | ~128 px | 112 px desktop, 72 px mobile |
| Grid gutter | ~30 px | 20–24 px |

---

## 3. Dashboard reference — measured structure

A 1920 × 1080 application screenshot. Observed:

- **Persistent left sidebar**, ~300 px, white, 1 px right border
- Brand mark + wordmark pinned top-left
- **Search row** with a magnifier glyph and a `Ctrl+K` shortcut chip on a soft
  grey field
- **Grouped navigation labels** in small uppercase grey ("Social", "Manager")
- **One selected item** on a soft grey rounded background; all others plain
- **Billing and Settings pinned to the bottom** of the sidebar
- **Thin top header** (~70 px) with a sidebar-collapse glyph left and an avatar
  right — no other chrome
- **Page title + one-line subtitle**, with the **primary action aligned right**
- Spacious content area, minimal borders, hairline table rules

### Adaptation to Zybble

Implemented as a real React component (`src/components/product/AppFrame.tsx`),
not an image. Navigation is re-authored for a repurposing product and contains
**no social publishing or scheduling features**:

| Reference | Zybble |
| --- | --- |
| Overview | Overview |
| Social → New Post, Calendar, All Posts | **Create** → Upload, Projects, Clips |
| Manager → Connections, Team | **Workspace** → Captions |
| Billing, Settings (pinned) | Billing, Settings (pinned) |
| Avatar top-right | Credit balance chip + avatar top-right |
| "Calendar" + "New post" | "Clips" + "New project" |

The same frame is reused for the hero preview, and smaller cards drawn from the
same tokens are used on the workflow and feature panels.

---

## 4. themultifeed.com — live inspection

Heading structure confirms the slice reading:

- `h1` — "Post to all your social accounts from one place"
- `h2` — "Three steps. / Then you're done for the week."
- `h2` — "One draft. / Change the caption per platform."
- `h2` — "What people say."
- `h2` — "Unlimited posts on every plan. / You pay for accounts, not posts."
- `h2` — "Questions. / The ones we get a lot."
- `h2` — "Plan the week. / Then stop thinking about it."

The two-line heading pattern is used on **every** section heading, confirming it
as a deliberate system rather than a one-off. The site declares `--font-sans`,
`--font-display` and `--font-heading` custom properties and a `--radius: 0.5rem`
base, built on Tailwind.

---

## 5. What was reproduced, and what was deliberately not

### Reproduced (layout and visual principles)

- Section order and the overall narrative arc
- Two-tone headings and the dash eyebrow
- Scenic backdrop + floating UI card treatment
- Alternating media placement in steps and features
- Split FAQ and split final CTA
- Three pricing cards with a highlighted middle option
- Thin four-column footer with a divided bottom row
- Restrained borders, radii and shadow language

### Deliberately not reproduced

| Reference element | Why not |
| --- | --- |
| MultiFeed logo, wordmark, artwork, copy | Third-party IP. Zybble's mark, imagery and copy are original. |
| The painterly meadow photograph | Original Zybble backdrops were generated instead (see `ASSET_REGISTER.md`). |
| "100+ people use it" + avatar stack | A user-count claim Zybble cannot substantiate. Replaced with three factual trust points. |
| Monthly / yearly toggle | Zybble sells one-time credit packs; a billing toggle would misrepresent the model. |
| Per-tier feature differences | Zybble's packs are feature-identical by specification. |
| Testimonial avatars, @handles, highlighted phrases | No avatars or handles were supplied; inventing them is fabrication. |
| Masonry stagger + fade-out mask on testimonials | A fade implies more content than exists. Nine equal cards in a 3×3 grid. |
| Social publishing / scheduling navigation | Not a Zybble capability. |

### Zybble-specific additions

- **Horizontal sample-clip carousel** — the signature section, with real
  playable MP4s, verified durations and real extracted poster frames.
- **Dark violet band** in the trust-strip slot, carrying an honest statement
  while the brand strip is gated.
- **Credit explainer** block under pricing, because a one-time credit model
  needs explaining in a way a subscription does not.

---

## 6. Colour translation

The reference is a green-accented, light-grey-page design. Zybble is a
violet-accented, white-page design. The mapping used:

| Reference role | Reference value | Zybble token |
| --- | --- | --- |
| Page background | light grey `#F9F9FA` | `--color-canvas` `#FFFFFF` |
| Panel / card fill | grey `#F2F2F3` | `--color-surface` `#F8F7FC` |
| Accent | green `#16A34A` | `--color-violet` `#6745F5` |
| Heading ink | near-black | `--color-ink` `#171525` |
| Body | mid grey | `--color-body` `#646174` |
| Accent band | — | `--color-violet-deep` `#1F1540` |

Violet is reserved for primary actions, selected states, AI indicators and the
highlighted pricing card. Everything else stays neutral, exactly as the brand
specification requires.
