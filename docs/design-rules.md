# Design rules for richabh.com

How the five skills apply to this site, so later work stays consistent. Where a skill
conflicts with the brief, the brief wins; those overrides are listed so nobody "fixes" them.

Sources: tasteskill (taste-skill), aiforui.dev (emilkowalski/skills: emil-design-eng,
animate, review-animations, interrupt-ui), interfaces.dev (jakubkrehel/skills: better-motion,
better-ui, better-typography, better-accessibility, better-layout), transitions.dev,
stageshow (benjitaylor/skills).

## Design read

Developer portfolio for founders, studios and hiring leads, in an editorial, playful-but-restrained
language: paper and ink, sticker details, per-project accents. Dials: variance 7, motion 4, density 3.

## Brief overrides (intentional, do not change)

| Skill rule | Why it does not apply here |
|---|---|
| Typefaces | Bricolage Grotesque for headings and the wordmark, Hanken Grotesk for text, DM Mono for labels. Chosen by the owner on 2026-12-26 from a comparison on the real pages, replacing the brief's Inter Tight + JetBrains Mono. `/creative` keeps its own fonts. |
| Warm-paper palette banned (taste) | That ban targets premium-consumer briefs; the brief asks for warm off-white paper. |
| One accent per page (taste) | The brief defines a per-project accent system. |
| No section-number eyebrows, max 1 eyebrow per 3 sections (taste) | Use a quiet section label above or alongside each heading. |
| No locale/time strips (taste) | The brief asks for the live IST clock and the coordinates line. |
| One marquee per page (taste) | The hero uses one static wordmark and an interactive star. The skills marquee remains. |
| Dark mode by default (taste) | The brief asks for a light paper theme only. |
| Headline tracking -0.01 to -0.02em (better-typography, heuristic) | The brief asks for tight tracking on large headings. In Bricolage that is -0.03em (-0.028em on the wordmark); tighter than that and its notched joints touch. |
| Shadows instead of borders (better-ui) | The sticker look is ink borders + hard offset shadows. |
| Spring bounce always 0 (better-motion) | The brief asks for playful springs; follow Emil's range instead: bounce 0.1-0.25. |

## Motion

- Decide whether to animate first. Frequent actions get little or no motion; sections don't get
  scroll reveals. Projects and the Lab carry the motion.
- Durations: press feedback 150ms; hover lifts and small state changes 200-300ms;
  dropdown open 250ms / close 150ms; toast 300-400ms. UI motion stays under 300ms except
  the hero loader and the Lab.
- Hero loader (asked for by the owner on 2026-12-09, replacing the earlier "no spinner, don't
  delay the page" brief): paper screen, "Loading" and a 1-100 counter, the real hero star
  spinning in the centre (linear). At 100 the screen dissolves (700ms ease-out), the star
  slows to upright and springs into its slot (950ms `--ease-spring`), the wordmark rises
  (650ms ease-out, from 180ms, 110ms apart), stickers follow (from 700ms). Any input skips
  it; it never runs for reduced motion, paused motion, deep links or other pages. Timing
  lives in `INTRO` in `lib/boot-script.ts`.
- The wandering star (approved by the owner on 2026-12-22) is a deliberate exception
  to restrained motion: it leaps between section headings, naps when nothing happens and jumps
  into the computer on the way to /creative. It never covers a control, the hero at rest is
  unchanged, and it is off for reduced and paused motion.
- Easing: enters/exits `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-out-quint`); playful lifts
  `--ease-spring` (linear() spring, ~9% overshoot); constant motion (marquees) linear.
  Never ease-in on UI. Never `transition: all`: name the properties.
- Scale: press 0.96 everywhere. Popovers enter from 0.97 and exit to 0.99, origin toward
  the trigger. Never scale from 0.
- Exits are faster than enters. Keep things interruptible: transitions or springs for
  anything that can be toggled; keyframes only for one-time entrances and loops.
- Reduced motion: drop movement, scale and blur; keep opacity and colour. The "Pause motion"
  switch in the site menu stops autoplaying motion (WCAG 2.2.2). Its old place in the hero's
  top row now holds the "Creative POV" link to /creative, a separate world with its own
  rules in docs/creative/; nothing in this file applies there.
- Performance: animate transform, opacity, filter, clip-path only. Write per-frame values to
  `element.style`, never React state. `will-change` only where a loop runs. A custom property
  that changes often goes on the element that reads it, never on `<html>`: custom properties
  inherit, so there each change restyles the whole page.
- Motion components use `m.*` inside `LazyMotion` (strict).

## UI details

- Radius system: pills for interactive things (buttons, chips, stickers); 1.75rem for tiles and
  cards. Nested radius is concentric: outer = inner + padding + border.
- Hover effects rely on Tailwind v4's `hover:` (gated to hover-capable devices).
- Screenshots get a 1px inset outline (`outline-black/10`).
- Icons: the star is the brand mark. No new hand-drawn icon sets.
- No OS-drawn UI on paper. Pick lists use `components/contact/listbox-select.tsx` (a WAI-ARIA
  select-only combobox: paper panel, ink border, 4px/5px hard shadow, lime highlight row, the
  star marks the chosen option, 44px rows, flips above the trigger when there's no room below)
  instead of a native `<select>`, whose open list is the OS's white panel and blue highlight.
- Browser surfaces are themed too: lime `::selection`, a paper/ink page scrollbar
  (`scrollbar-color`), autofill as a faint lime wash instead of the browser's slab, and
  the message box grows with its text (`field-sizing: content`) instead of showing a resize grip.

## Typography

- Body 1.5-1.6 line-height, 60-75 character measure, `text-pretty` on paragraphs,
  `text-balance` on headings. Inputs 16px or larger (no iOS zoom). Tabular numbers on the clock.
- Rendered copy uses typographic apostrophes and quotes. No em or en dashes anywhere visible;
  ranges use a hyphen.

## Accessibility

- Every section stays visible without JavaScript. Focus rings are 2px ink with offset.
- `scroll-padding-top` matches the sticky header so focused and linked targets aren't hidden.
- Hit areas of at least 24px; touch targets aim for 40-44px.
- Forms: label above, error below with `aria-describedby`, `aria-invalid`, focus the first
  invalid field on submit, `autocomplete` tokens, mark the optional field instead of the required ones.
  Radio chip groups are `role="radiogroup"` fieldsets, so `aria-invalid` is valid there and
  the chips' borders turn `red-ink` with the error.
- Two-column blocks (contact) split at `lg`, not `md`: at tablet widths they stack under the
  heading on columns 4-12, like About. Display-size link text (`Say hello ↗`) is `whitespace-nowrap`
  so the arrow never drifts away from its word.
- Lab experiments work with a pointer, touch and the keyboard.

## Faux UI (stageshow), when a real image isn't available

- One hero object filling at least two thirds of the tile, bleeding off an edge (crop 10-40%).
- Flat and frontal unless a tilt is earned. 3-7 real strings; UI text 11-15px at displayed size.
- Real product screenshots beat illustrations (taste-skill). Use them where they exist.
