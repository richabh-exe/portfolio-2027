# Creative brief: richabh.com/creative ("Creative POV")

**Status:** Proposed for checkpoint 1 (2026-12-11) · **Evidence checked:** 2026-12-11

This is a separate world from the main site. `docs/design-rules.md` governs the main site only.
Accessibility, honest content and performance rules still apply here (see "Non-negotiables").

## Situation

- **Subject:** Rishabh Shukla ("Richabh"), a creative developer in Lucknow who also writes
  proposals for U.S. public-sector contracts. The main site at richabh.com is the calm,
  daytime portfolio. `/creative` is the second point of view.
- **Audience:** first, people who already clicked "Creative POV" on the main site, who are
  curious and have a few minutes. Second, studios and founders who want proof he can make an
  immersive site, not just describe one.
- **Desired action:** remember him, then get in touch. A visitor who is already convinced
  must reach the contact and the main site in one step from anywhere.
- **Success measures:** the owner approves it as "creative" (stated test, 2026-12-11);
  visitors reach the end (scroll depth and contact clicks in PostHog, which already runs).
- **Constraints:** no budget for paid assets yet (free and procedural first) · deadline not
  set · devices: mid-range Android phone, laptop with integrated GPU, recent iPhone ·
  WCAG 2.2 AA · Next.js 16 in this repo · maintained by the owner, with Claude.

## What the owner asked for (2026-12-11)

- Replace "Pause motion" in the hero with a **Creative POV** button that opens `/creative`.
- Make it like the Instagram reel (2D scroll choreography plus 3D objects: dot to hero, torn
  paper into a vivid timeline, layered project cards, objects as interface) and, less so,
  kushdeveloper.me.
- It must be **totally different** from the main site: other colours, other fonts, another
  experience.
- **Colour:** one bold colour as the whole world, the way the reel uses orange. Not white,
  not black, not the purple and blue that AI-made sites keep choosing. Noise and texture are
  welcome.

## Brand truth (with sources)

1. Writes proposals for U.S. public-sector contracts, since 2023: dense requirements turned
   into answers evaluators can follow (source: `about-richabh.md`).
2. Takes web projects on evenings and weekends, overlapping U.S. hours (source:
   `about-richabh.md`). The web work literally happens after hours.
3. Lives and works in Lucknow, India (source: `lib/content.ts`).
4. Built Kosh UI, an animated React component library. Assumption: the name is कोश,
   "treasury" or "lexicon" (to confirm).
5. Built Life OS, the system he runs his journal, goals and contacts on, with limits
   enforced in code (source: `about-richabh.md`).
6. Built Poocho, an anonymous question app (source: `about-richabh.md`, repo screenshots not
   opened). Assumption: the name is पूछो, "ask" (to confirm).
7. Runs a Lab of small type and touch experiments (source: main site).

Missing, and needed from the owner: life milestones with dates, a portrait, books, music,
and anything else that is genuinely his. See "Content we need" in `README.md`.

## Territories

All three use one bold colour field with grain, per the owner's taste. They differ in idea,
story and interaction, not only in colour.

| | A. After Hours (recommended) | B. The Submission | C. Pehle Aap |
| --- | --- | --- | --- |
| Thesis | By day he writes proposals; after hours he builds. `/creative` is the night shift, lit by a sodium streetlight that turns everything amber. | The site is a bid package addressed to the visitor: cover sheet, compliance matrix, past performance, key personnel. | Lucknow's famous courtesy, "after you": the site keeps handing the visitor the next move. |
| Colour world | Sodium amber, burnt-umber ink, India Post red | Manila-folder yellow, stamp red, carbon-copy blue ink | Chikan-white on rose-pink, or kite colours |
| Feels like | Walking into a warm, lit room at night | Opening an over-prepared dossier, with jokes in the margins | A polite, playful conversation |
| Signature | Tearing the day's paper away to reveal the amber night | Stamping sections "COMPLIANT" as you read them | Every section offers two doors; you pick |
| Main risk | Scope creep across many objects | Reads as a one-joke gimmick; few chances for 3D | Easy to slide into cliché; illustration-heavy |
| 3D fit | Strong: objects on a desk | Weak | Medium |

**Recommendation: A, After Hours.**
- **True:** his web work really is after-hours work.
- **Explains the difference between the views:** the main site is daytime paper and `/creative` is the same person at night.
- **Earns the orange:** sodium streetlights really do turn a street one colour.
- **Keeps what you liked in the reel:** every beat is there, but each object comes from his life.

## The selected concept (A, proposed)

| Element | Answer |
| --- | --- |
| Core proposition | Meet the person behind the portfolio: what he makes when the proposal work stops. |
| Concept thesis | Because Rishabh writes U.S. public-sector proposals by day and builds for the web after hours, `/creative` is the night shift: the day's paper tears away, sodium light floods the page, and each object on his desk opens a piece of the work. Visitors leave knowing who he is, not just what he lists. |
| Emotional trajectory | Entry: a hush, then a flood of warm light · Exploration: rummaging through a desk that is clearly someone's · Resolution: posting a letter, then the sun coming up. |
| Narrative | Day ends (paper) → light comes on (who he is) → the road here (journey) → the work (case files) → the desk (objects) → write to him (post box) → back to daylight. |
| Colour | One field: sodium amber with film grain. Ink: burnt umber, not black. One accent: India Post red, used only on things you can touch. The main site's paper appears once, as the day page that tears. |
| Type (to test) | A high-contrast Indian poster display face that also sets Devanagari (candidate: Rozha One, OFL), a sturdy text face with Devanagari (candidate: Mukta, OFL), and **his own handwriting**, scanned, for notes. None of the main site's fonts. |
| Image | His portrait as an amber/umber duotone with halftone grain. Project screens tinted to sit in the light. |
| Material | Paper fibre, grain, a slight flicker in the light. Objects are flat-shaded and chunky, one style throughout. |
| Motion grammar | **Flood** (light spreads from a point; entry and exit only) · **Tear** (day paper rips; once) · **Tug** (the red tape pulls the journey sideways, scroll-scrubbed) · **Weight** (drawers, pages and the letter move with mass) · **Hum** (a faint flicker; off when motion is paused). |
| Signature interaction | Tearing off the day: scrolling (or dragging, or pressing Space) rips the paper page in two and the amber night shows through. Reduced motion: the page fades instead. Keyboard: Space and arrow keys scroll it as normal. |
| Conversion | The post box is the contact: a real form plus a "copy email" fallback. A fixed "Write to me" link and "Back to daylight" link stay on screen in every beat. |
| Protect | Real content only, the main site's calm, and a direct path for people in a hurry. |
| Does not belong | The reel's cream and orange collage letters, its illustrated character, a copy of its shelf, turntable, flip-book and handheld set, black or purple backgrounds, and fake numbers. |

## Storyboard (beats)

| # | Beat | What happens | Medium |
| --- | --- | --- | --- |
| 0 | The switch | On the main site, "Creative POV" is pressed. A single amber point appears at the button, swells and floods the screen, and the browser lands on `/creative` already amber. | CSS on the main site, then a full page load |
| 1 | Lights on | Oversized name and duotone portrait under the light. The scale jump from the point to the full-bleed name is the reveal. A short line about the night shift. | DOM, CSS, one image |
| 2 | The day tears | A proposal page in the main site's paper (redacted "Section L.3, Technical Approach") scrolls up and tears in two. | SVG mask and texture, scroll-scrubbed |
| 3 | The road here | A horizontal run of dated milestones, tied together by a red tape that draws as you scroll, with handwritten notes along it. | DOM plus an SVG path, scroll-driven horizontal pin; a plain list without JS or with reduced motion |
| 4 | Case files | Projects as overlapping file cards: pull one forward to see its screens. Links go to the live projects. | DOM, CSS 3D stacking |
| 5 | The desk | Kosh as a type-case of drawers with live components inside. Life OS as a red ledger whose pages turn. Poocho as slips of questions. Books and a radio only if they are real. | CSS 3D and DOM; live React components |
| 6 | Write to me | An India Post pillar box. Write a note, fold it, post it. | The one real-time 3D object: a procedural three.js scene (no downloaded model). SVG fallback. |
| 7 | Back to daylight | Pull the lamp chain: the light drains, paper returns, and the browser goes back to the main site. | CSS, then navigation |

## Concept-to-execution map

| Design choice | Link to thesis | Visitor benefit | Validation | Status |
| --- | --- | --- | --- | --- |
| Amber field with grain | Sodium light at night | Instantly a different world from the main site | Owner approval; contrast check of ink on amber | Proposed |
| Day page tears | Proposal work ends, web work begins | Explains who he is without a paragraph | Prototype on a mid-range phone | Proposed |
| Red tape journey line | Public-sector work, wryly | One line to follow through the milestones | Usability: can a visitor find a given year? | Proposed |
| Objects mapped to projects | Only things he actually made or uses | Exploring feels like visiting, not reading | Owner confirms every object is true | Proposed |
| Post box contact | Where you post a letter in India | A memorable, real way to get in touch | Form works; fallback without WebGL | Proposed |
| Lamp chain back to day | Switching views is switching the light | The way back is always one action away | Keyboard and screen reader test | Proposed |

## Tests applied

- **Interchangeability:** swap in another developer and the day job, the red tape, Kosh's
  drawers, the ledger and the post box all stop making sense. Passes.
- **Cliché audit:** a big name in the hero and horizontal scroll are common. They stay
  because the scale jump is the reveal and the journey is genuinely sequential. A cursor
  spotlight was considered and dropped.
- **Decision test:** the 404 is a dark street with one light out. The footer is the
  street sign. The "Back to daylight" link is always visible.

## Non-negotiables

- Every word and fact is real. Placeholders are marked as placeholders.
- Native scroll stays the baseline. Everything is reachable by keyboard and works on touch.
  Reduced motion and "paused motion" keep the meaning with fades instead of movement.
- No WebGL, no JavaScript or a lost GPU context still gives a complete, readable page.
- three.js loads only on `/creative`, never on the main site.

## Decisions needed at checkpoint 1

1. Direction: A (After Hours), B or C?
2. Colour: sodium amber as the world, or another single colour you prefer?
3. Content: the milestones, portrait and objects listed in `README.md`.
