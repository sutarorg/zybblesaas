# Zybble Design System

Single source of truth: `src/app/globals.css`. Every token below is declared
there inside Tailwind v4's `@theme` block, so each one is usable as a utility
(`bg-surface`, `text-body`, `rounded-panel`, …) and as a CSS variable.

---

## 1. Colour

### Brand — non-negotiable

| Token | Value | Use |
| --- | --- | --- |
| `--color-violet` | `#6745F5` | Primary actions, selected states, AI indicators, highlighted pricing |
| `--color-violet-hover` | `#4E32CB` | Hover / active on primary |
| `--color-violet-light` | `#EEE9FF` | Accent chips, icon tiles, AI badges |
| `--color-canvas` | `#FFFFFF` | Page background |
| `--color-surface` | `#F8F7FC` | Panels, cards, section bands |
| `--color-ink` | `#171525` | Headings |
| `--color-body` | `#646174` | Body text |
| `--color-line` | `#EAE8F0` | 1 px borders |
| `--color-success` | `#16A34A` | Success icons, borders, fills |
| `--color-warning` | `#E9A23B` | Warning icons, borders, fills |
| `--color-error` | `#DC4545` | Error icons, borders, fills |

### Derived

| Token | Value | Why it exists |
| --- | --- | --- |
| `--color-violet-tint` | `#F4F1FF` | Lighter wash than `violet-light` |
| `--color-violet-deep` | `#1F1540` | The dark violet band |
| `--color-violet-deep-2` | `#2B1F58` | Second step of the dark band |
| `--color-surface-2` | `#F3F1FA` | Selected rows, chips on `surface` |
| `--color-muted` | `#706D83` | Quiet meta text. **Tuned to 5.0:1 on white and 4.7:1 on `surface`** so small labels still pass AA |
| `--color-line-strong` | `#DDD9E8` | Hover border |
| `--color-success-ink` | `#0E7A37` | The only green used for **text** |
| `--color-warning-ink` | `#8A5A09` | The only amber used for **text** |
| `--color-error-ink` | `#B62E2E` | The only red used for **text** |
| `--color-success-soft` / `-warning-soft` / `-error-soft` | `#E8F6ED` / `#FDF3E4` / `#FCEBEB` | Status surfaces |

> **Rule:** the three brand status hues are tuned for icons, borders and fills.
> They do not meet AA as small text on their own surfaces, so status *text*
> always uses the `-ink` pair. This is enforced by `qa/contrast.mjs`.

### Contrast reference (measured)

| Pair | Ratio |
| --- | --- |
| `ink` on `canvas` | 15.9:1 |
| `body` on `canvas` | 6.1:1 |
| `muted` on `canvas` | 5.0:1 |
| `muted` on `surface` | 4.7:1 |
| `violet` on `canvas` | 5.6:1 |
| white on `violet` | 4.7:1 |
| white on `violet-deep` | 17.1:1 |

---

## 2. Typography

**Geist Sans** (self-hosted via the `geist` package), `Geist Mono` for the
`⌘K` chip. `font-feature-settings: "cv11", "ss01"`.

Scale is a 1.25 major third, tuned to ~90% of the reference density.

| Token | px | Use |
| --- | --- | --- |
| `--text-micro` | 11 | Chips inside product previews |
| `--text-xs` | 12 | Badges, uppercase labels |
| `--text-eyebrow` | 12.5 | Section eyebrows |
| `--text-sm` | 13.5 | Captions, meta, footnotes |
| `--text-base` | 15 | **Default body** |
| `--text-md` | 16 | Prose, form fields, accordion questions |
| `--text-lg` | 17 | Section ledes |
| `--text-xl` | 19 | Small headings |
| `--text-2xl` | 22 | Card headings (h3) |
| `--text-3xl` | 26 | — |
| `--text-4xl` | 32 | Pricing figures |
| `--text-5xl` | 42 | Section headings, desktop |
| `--text-6xl` | 60 | Hero headline, desktop |

### Fluid display utilities

Defined as `@utility` so they clamp cleanly from 360 px to 1440 px without
media-query steps:

| Utility | Clamp | Line height | Tracking |
| --- | --- | --- | --- |
| `.text-display` | `clamp(2.125rem, 1.05rem + 4.78vw, 3.75rem)` | 1.04 | −0.032em |
| `.text-section` | `clamp(1.75rem, 1.18rem + 2.53vw, 2.625rem)` | 1.08 | −0.028em |
| `.text-subsection` | `clamp(1.375rem, 1.1rem + 1.22vw, 1.875rem)` | 1.14 | −0.025em |

Headings use `text-wrap: balance`; paragraphs use `text-wrap: pretty`.
Measure is capped at `46–62ch` depending on context.

### Two-tone heading pattern

Every section heading is two lines: the first in `ink` at weight 600, the second
in `body` at weight 400. Implemented once in `<SectionHeading lead trail />`.

---

## 3. Spacing

8 px base with a 4 px sub-grid. Tailwind's default scale is used directly
(`gap-2` = 8 px, `gap-4` = 16 px, `gap-5` = 20 px, `gap-6` = 24 px).

| Utility | Mobile | ≥768 | ≥1024 |
| --- | --- | --- | --- |
| `.section-y` | 72 px | 88 px | 112 px |
| `.section-y-tight` | 56 px | 64 px | 80 px |
| `.container-site` padding-inline | 20 px | 32 px | 40 px |

`.container-site` max-width is **1200 px** (`--container-site: 75rem`).
Long-form prose is capped at `72ch` inside a 736 px column.

---

## 4. Shape and depth

| Token | Value | Use |
| --- | --- | --- |
| `--radius-control` | 10 px | Inputs, icon buttons, menu items |
| `--radius-card` | 16 px | Cards, accordion items |
| `--radius-panel` | 20 px | Large panels, hero frame, dialogs |
| `--radius-pill` | 999 px | Buttons, chips, badges |

Shadows are deliberately restrained — there are four, and three of them are
almost invisible:

| Token | Use |
| --- | --- |
| `--shadow-xs` | Sticky header once scrolled |
| `--shadow-card` | Highlighted pricing card, carousel cards |
| `--shadow-float` | Floating product cards, dropdown, dialog |
| `--shadow-violet` | Primary button only |

**Not used anywhere:** gradients on text, glassmorphism panels, decorative
blobs, more than one radius per component, drop shadows on body copy.

---

## 5. Components

### Button — `ui/Button.tsx`

| Prop | Values |
| --- | --- |
| `variant` | `primary` (violet), `secondary` (white + border), `ghost`, `onDark` |
| `size` | `md` = 44 px, `lg` = 48 px |
| `withArrow` | adds the reference's trailing chevron |

`ButtonLink` is the same surface over `next/link`. Both share one class string,
so a visual change lands in one place.

### Section primitives — `ui/Section.tsx`

`Container`, `Eyebrow` (dash + label, with an `onDark` tone),
`SectionHeading` (two-tone, `align` and `tone`), `SectionLede`.

### Product previews — `product/`

`AppFrame` is the full application chrome from the dashboard reference.
`ProductPreviews.tsx` exports the seven composed previews used across the site.
All are marked `aria-hidden="true"` — they are illustrations of an interface and
the surrounding headings carry the meaning. Their thumbnails use **real poster
frames** extracted from the sample videos, never generated artwork.

### Carousel — `marketing/ClipCarousel.tsx`

Native horizontal scrolling with CSS scroll-snap, enhanced with pointer
dragging. Behaviour contract:

- `scroll-snap-type: x mandatory`, `scroll-snap-align: start`
- `scroll-padding-left` matches the mobile gutter so snapping does not eat it
- card width `min(74vw, 268px)` → ~1.3 cards at 360–430 px, 3 at 768 px,
  4 at 1280 px+
- dragging is disabled for touch pointers (native scrolling is better) and
  suspends snap while active
- a drag longer than 6 px swallows the click that follows
- `<video>` is mounted only on first play, with `preload="none"`; the poster is
  a lazy `next/image`
- exactly one clip plays at a time; a clip scrolling out of view is paused by an
  `IntersectionObserver` rooted on the track
- prev/next are real buttons, disabled at the ends — this is the non-drag
  alternative required by SC 2.5.7
- a visually hidden `aria-live` region announces "Showing clips X to Y of N"
- the larger preview is a native `<dialog>` (focus trap and Escape for free)

### Accordion — `marketing/Faq.tsx`

Native `<details>` / `<summary>`. No JavaScript, correct semantics, and
browser find-in-page opens a closed panel. The `+` glyph rotates 45° on
`group-open`.

### Authentication — `components/auth/*`

Added in Phase 3. Built entirely from the existing tokens — there is no
second design system for auth, and no component below introduces a new
colour, radius, shadow or type size.

| Component | Role |
| --- | --- |
| `AuthLayout` | Two-panel page frame. Left: brand — mark, illustration, the positioning statement and the three workflow steps. Right: the working column with the form. Below `lg` the left panel is dropped to a brand strip, so the submit button is never pushed under the keyboard. |
| `AuthCard` | The form column. Owns the single `h1` so no screen can ship two or none. `AuthStatusIcon` supplies the status glyph. |
| `AuthInput` | Labelled text input. Error wired through `aria-describedby`; placeholders are never used as labels. |
| `PasswordInput` | `AuthInput` plus a real `<button>` toggle with `aria-pressed` and a live region, because the visual change is invisible to a screen reader. |
| `PasswordStrength` | Meter plus requirement checklist, scored by `lib/auth/password.ts`. |
| `AuthSubmitButton` | Same pill/height/colour tokens as `Button`. Disabled only while a request is in flight or a cooldown applies. |
| `AuthErrorMessage` / `AuthSuccessMessage` | `role="alert"` / `role="status"`. The error variant is focusable so submit can move focus to it. |
| `AuthFormStatus` | Renders whichever submission-level message applies, identically across all four forms. |
| `AuthCardSkeleton` | Shell for panels that read the query string, sized to avoid layout shift. |

#### Auth-specific sizing

| Token | Value | Why |
| --- | --- | --- |
| Panel split | 50 / 50 at `lg` | The brand side needs width for the illustration; the form side needs no more than `max-w-[26rem]` |
| Form column | `max-w-[26rem]` (416 px) | A single-column form reads badly wider than this |
| Illustration frame | `rounded-[28px]`, `bg-#ece3f8` | The artwork carries its own flat background; framing at that exact colour turns what would be a mismatched rectangle into a deliberate panel |
| Input height | 48 px | Taller than the site's 44 px control — these are the most-typed fields on the site, and 48 px is a comfortable touch target |
| Submit height | 48 px | Matches the input, full width |
| Column padding | 24 px mobile / 32–48 px desktop | Same scale as `rounded-panel` cards elsewhere |

#### The scroll contract

From `md` (768 px) the authentication screen is exactly one viewport and the
document cannot scroll at all. **The left panel never moves; the form column
is the only thing that scrolls.** Verified at 768×600, 820×700, 900×800,
1024×520, 1024×700, 1280×520, 1280×800, 1440×900 and 1920×1080 — the aside
reports zero overflow at every size and `window.scrollY` stays 0 after
scrolling to the end of the document.

The frame is `position: fixed; inset: 0` from `md` rather than a clipped grid.
That is not belt-and-braces: a clipped grid with an `overflow-y: auto` child
let that child's overflowing content extend the document's scrollable area by
59 px on the signup form, so the whole page nudged even though every box in
the tree measured correctly. A fixed element contributes no scrollable
overflow at all, so the only scroll region left is the form column.

Between `md` and `lg` the left panel is brand and text without the
illustration — there is no room for artwork beside a form at 768 px. From
`lg` the illustration joins it.

Making "never scrolls" true rather than aspirational is the illustration's
job: it is the flexible element in the column, capped at `max-h-[46vh]` and
allowed to shrink. The heading, the supporting copy and the footer are
`shrink-0`, so they always fit and nothing is ever clipped or hidden behind a
scrollbar.

#### Why the left panel disappears below `lg`

An illustration beside a form on a 390 px screen pushes the submit button
below the fold and under the software keyboard — both of which were explicit
failures to avoid in Phase 3. So the brand panel is `hidden lg:flex` and the
mobile layout is mark → form → footer, in that order. The keyboard test in
`qa/auth.mjs` still passes at a 420 px viewport.

#### Two validation rules that are layout decisions

1. **Blurring an empty, never-typed field raises no error.** Tabbing past an
   empty field is not a mistake yet.
2. **The error summary appears only after a submit attempt.** Both rules
   exist because of a defect found in QA: blurring the autofocused email
   field injected a summary above the form between `mousedown` and `mouseup`,
   which moved the link the user was clicking and swallowed the click
   entirely. Validation must never move the page under the cursor.

### Dashboard — `components/dashboard/*`

Added in Phase 4. Same tokens, same radii, same motion. The only new CSS is
one component class (`.zy-range`) and one new structural decision (variants
instead of class overrides — see below).

| Component | Role |
| --- | --- |
| `DashboardShell` | Sidebar + 64 px sticky top bar + content column. Owns collapse state, the drawer, ⌘K and the backend notice |
| `Sidebar` | Grouped navigation. 232 px expanded, 76 px collapsed, 272 px drawer below `lg` |
| `CommandSearch` | Native `<dialog>` palette over the static destinations |
| `PageHeader` | `h1` + supporting line + one primary action. Every route uses it, so no page ships two `h1`s or none |
| `Panel` / `PanelHeading` | The white card and its heading row. `tone="danger"` for destructive sections |
| `StatCard` | One number. `value: string \| null` — null renders `—` |
| `StatusBadge` | The seven generation statuses, tone and label from `STATUS_META` |
| `EmptyState` | Icon, title, description, up to two actions. `tone` picks the surround |
| `ErrorState` / `UnavailableState` | `role="alert"` failure, and the "we cannot look" variant |
| `Skeleton*` | Four shells that mirror the layouts they replace |
| `QueryView` | Switches over all five `Query` states so no page can omit one |
| `Toolbar` | Search, filters, sort, grid/list, `aria-live` result count |
| `Records` | `ProjectCard`, `GenerationRow`, `ClipCard`, `PurchaseRow` — the data-ready layouts |
| `ConfirmDialog` | Destructive confirmation requiring a typed phrase |
| `Dropzone` / `GenerationConfigPanel` / `UploadWorkspace` | The upload workflow |
| `GenerationTimeline` | Stage list with real timestamps and no percentage |

#### Dashboard-specific sizing

| Token | Value | Why |
| --- | --- | --- |
| Sidebar expanded | 232 px | 16.1 % of 1440 and 15.1 % of 1536 — inside the 15–16 % the reference uses |
| Sidebar collapsed | 76 px | Fits a 36 px icon button with even gutters |
| Sidebar drawer | 272 px | Comfortable at 360 px without covering the whole screen |
| Top bar | 64 px | Lighter than the marketing header's 68 px; this one is furniture, not navigation |
| Content max width | `82rem` (1312 px) | Wider than the marketing container because tables and galleries need it |
| Nav item | 40 px tall, `rounded-control` | 24×24 minimum with room to spare |

#### `.zy-range`

A 6 px slider track is a 6 px pointer target, which fails SC 2.5.8. The
input is 24 px tall with a transparent background and the visible track
painted by `::-webkit-slider-runnable-track` / `::-moz-range-track`, so the
control looks thin and behaves as a full-height target.

#### Variants, not class overrides

`cn()` is a plain joiner with no conflict resolution — by design, to avoid a
dependency. That means passing `py-6` alongside a base `py-14` leaves both in
the class list and lets CSS source order decide, which silently kept the
larger value in one empty state and silently dropped a red border on the
account-deletion panel.

The rule that came out of that: **a component that needs a different
surround exposes a variant.** `EmptyState` has `tone="panel" | "inset" |
"bare"`, `Panel` has `tone="default" | "danger"`. `className` is still
accepted for genuinely additive utilities, never for ones that compete with
the base.

#### Honest-state rules

1. A numeric display is `string | null`, and null renders `—`. Zero is a
   claim about an account; an em dash is the absence of one.
2. Nothing in a toolbar is disabled. The filters work — they filter an empty
   set, which is the truthful result.
3. A submit button may be unavailable, but only with the reason rendered
   next to it.
4. No progress percentage is shown unless a provider reports one.

### Contact form — `contact/ContactForm.tsx`

Five states: `idle`, `submitting`, `success`, `error`, `unavailable`.
Validation is on blur after first touch, plus on submit. An error summary with
`role="alert"` receives focus and links to each invalid field. Fields carry
`aria-invalid` and `aria-describedby`. `unavailable` is the honest Phase 1 state
and disappears the moment `CONTACT.endpointReady` is `true`.

---

### Form library decision

Zod was added; **React Hook Form was not**. The schemas in
`lib/auth/schemas.ts` are the shared contract with Phase 6 — the same objects
will validate Server Action payloads, so client and server cannot drift. A
second form runtime alongside the existing hand-rolled contact form would be
the "second design system" this section exists to prevent, so `useAuthForm`
reuses the contact form's behaviour with Zod doing the validation.

## 6. Motion

- Duration **150 ms** (colour), **200 ms** (default), **250 ms** (layout).
- Easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- Animated properties are limited to `background-color`, `border-color`,
  `color`, `box-shadow`, `opacity` and `transform`.
- Buttons translate 1 px down on `:active` — the only transform on an
  interactive element.
- **Nothing animates on scroll. Nothing autoplays. There are no entrance
  animations.**
- `@media (prefers-reduced-motion: reduce)` collapses every duration to 0.001 ms
  and disables smooth scrolling, including the carousel's programmatic scroll.

---

## 7. Responsive contract

Mobile-first. Breakpoints: 360, 390, 430, 768, 1024, 1280, 1440 — all seven are
captured in `qa/shots/` on every public route and `qa/shots-dash/` on every
dashboard route.

| Pattern | Mobile | Tablet | Desktop |
| --- | --- | --- | --- |
| Navigation | sheet behind a 44 px button | sheet | inline, centred, with dropdowns |
| Dashboard sidebar | off-canvas drawer | off-canvas drawer | fixed 232 px, collapsible to 76 px |
| Dashboard stats | 1 column | 2 columns | 4 columns |
| Clip gallery | 2 columns | 3 columns | 4–5 columns |
| Upload page | stacked, cost below the settings | stacked | 1.5fr / 1fr with the cost sticky |
| Dashboard tables | horizontal scroll inside a bordered panel | same | full width |
| Pricing | 1 column | 1 column | 3 columns |
| Testimonials | 1 column | 2 columns | 3 columns |
| Features / Final CTA | stacked, image under copy | stacked | 50/50 split |
| Workflow steps | stacked | stacked | 3 columns |
| Carousel | ~1.3 cards + gutter bleed | 3 cards | 4 cards |
| FAQ | stacked | stacked | 0.85fr / 1.15fr split, heading sticky |

No horizontal page scroll at any breakpoint — asserted by scrolling the viewport
right with the body's safety clip lifted and confirming `window.scrollX === 0`.

---

## 8. Accessibility rules baked into the system

- One focus style: `outline: 2px solid var(--color-violet)`, `offset: 2px`,
  applied globally through `:focus-visible`.
- `html { scroll-padding-top: 6rem }` so the 68 px sticky header never fully
  hides a focused element (SC 2.4.11).
- Every interactive element is ≥ 24×24 CSS px; icon buttons are 36–44 px.
  Two documented exceptions are handled rather than excused: the skip link
  is `sr-only` until focused, and a visually hidden radio or file input is
  not the target — its label is, and the label is measured instead.
- Decorative images carry `alt=""`; product previews are `aria-hidden`.
- Status is never colour-only — the error summary, field errors and the
  unavailable notice all carry text.
- Form controls always have a visible `<label>`, never a placeholder as a label.
