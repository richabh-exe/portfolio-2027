# Creative POV (richabh.com/creative): project record

## Worlds inside the computer · 2026-12-22

**Status: Built and tested on the `creative-worlds` branch. Not merged, not launched.**
The owner asked to see the ideas working before deciding what goes to main.

| Piece | What it does | Where |
| --- | --- | --- |
| The star's jump | The hero star sits on main-site headings, naps after 14 s and can be poked. "Creative POV" and the Lab's After Hours card make it leap; it lands in the computer and becomes the pixel smile | `components/hero/{wandering-star,creative-link,star-svg}.tsx`, `lib/creative-entry.ts`, `[data-entry]` in `after-hours.css` |
| The working computer | The aerial tunes between projects through static, the floppy loads one, the power key turns the room down | `stage.ts`, `machine.ts`, `materials.ts` |
| Three worlds | "Fall in" flies through the glass into Kosh UI (a city), Life OS (an archive) or Poocho (a storm of notes) | `worlds/{kosh,life,poocho}.ts`, `inside.tsx` |
| The wall of faces | On Say Hello you draw a face on the glass, then the camera backs away to a wall of computers | `worlds/wall.ts`, `doodle.ts` |

Choices the owner may want to change:

- **Poocho's world is blue.** The brief rules out AI-typical blue; this one is Poocho's own
  brand colour. To change it, edit the backdrop shader in `worlds/poocho.ts` and the default
  `--ground` on `.inside` in `after-hours.css`.
- **The wall is private.** The visitor's face is kept in their own browser and every other face
  is drawn by code, and the copy says so. A shared wall needs a database and moderation.
- **Sample data is labelled** inside the worlds. No visitors, numbers or quotes are invented.

How it behaves:

- One renderer draws everything. A world renders into `portal`, which the CRT shader samples,
  then straight to the canvas once you're inside. World code loads a chapter ahead and is
  disposed when you leave.
- Reduced motion and "Pause motion" swap flights for cuts and skip the star's jump. Without
  WebGL 2 the poster stays and "Fall in" becomes "View screens".
- `portal` uses 2 samples and at most 1.2 pixels a point. Four samples at full size halved the
  dive's frame rate on integrated graphics.
- The CRT shader reads the drawing with `textureLod`, and every shader compiles before the first
  frame. With a plain lookup the page froze for about 2 seconds on Windows.

Evidence (2026-12-22, production build, laptop with Intel Iris Xe):

- **Measured:** 57-61 fps on average in every scene and dive, at 1440 x 900 and 1.5x density, in
  headless Chrome. The worst single frame was 50 ms. Lighthouse on the home page, desktop: 97 /
  100 / 100 / 100. On mobile, performance is noisy: 62-84 on this branch and 60-84 on the commit
  before it, served the same way. So there is no measurable regression, but both miss the 95 bar.
  JavaScript on the home page grew by 1.5 KB gzip and contains no three.js.
- **Tested:** Chrome at 1440 x 900, 1024 x 768, 375 x 812, 320 x 568 and 812 x 375; keyboard;
  reduced motion; paused motion; no WebGL 2; scripts blocked (the page opens by itself after 8 s);
  the Back button, including a cached restore; opening in a new tab. The home hero at rest
  matches the commit before it pixel for pixel, apart from the clock and the pulsing status dot.
- **Stills:** `docs/screenshots/creative-worlds/`.
- **Not tested:** real phones, Safari, Firefox, screen readers, and how the sound feels.

Ideas not built yet: the circuit board as Lucknow at 2 AM (needs the owner's milestones), feeding
it paperwork, living on the visitor's clock, a pocket version, a photo slot, the X-ray lens and
the Hindi names. Search indexing is still off, and turning it on is the owner's call.

## After Hours · 2026-12-13

The active route uses the **After Hours** portfolio. Run `pnpm dev` and open
`/creative`. The main site and the creative route still have separate root layouts.

- `app/(creative)/creative/` contains the entry point, fonts and `after-hours.css`.
- `components/creative/after-hours/after-hours.tsx` coordinates scrolling, the menu,
  motion preferences and the existing project galleries. `sound.ts` supplies opt-in audio.
- `stage.ts` controls the camera, pointer input and chapter poses. `machine.ts` builds
  the computer in Three.js. `materials.ts` contains the studio lighting and CRT shaders.
- `public/creative/after-hours.webp` is a transparent render of the opening pose.
  It stays in place if WebGL 2 is unavailable. Navigation and galleries still work.
- Test dragging, wheel, keyboard, touch, reduced motion, the sound toggle, gallery
  navigation and the return to the main site before launch. Search indexing remains off.

## Earlier prototype notes · 2026-12-11

The following records describe the previous prototype. Its source and Blender
assets remain in the workspace and are outside the active route.

Read this first when work resumes. **The current source of truth for the story and every
screen is the owner's "Re: main story" (Draft 2, 2026-12-12)**: one night in Lucknow, from
3 PM to sunrise, told through every version of him at one desk. It isn't in this repo yet
(it carries personal details, and the repo is public), so ask the owner for it.
[mainstory.md](mainstory.md) here is the earlier "Night Treasury" draft, which Re: replaced,
and brief.md is the After Hours brief before that. Both are kept for their reasoning.

**Built (2026-12-12), on the `creative-pov` branch, not committed:**
- the hand-off from the main site (`components/hero/creative-pov-link.tsx`, `lib/creative-entry.ts`);
- the direct-visit loader, also called the prologue (`components/creative/re/prologue.tsx`);
- the room and Chapter I's opening (`components/creative/re/`).

The room is modelled from code in Blender (`tools/creative/build_room.py`). Assets, licences,
rebuild steps and measured sizes are in [assets.md](assets.md), under "Re: build assets".

Details live in [brief.md](brief.md),
[research.md](research.md) and [assets.md](assets.md). The work is tracked in GitHub issues
labelled `creative-pov` in richabh-exe/portfolio-2027: tracking issue #14, with #5-#13 as
its sub-issues. Section issues get filed after checkpoint 1 (#7).

## Phase and scope

- **Current phase:** Direction (checkpoint 1 pending)
- **Requested scope:** a "Creative POV" button in place of "Pause motion", opening a separate,
  immersive, creative version of the portfolio at `/creative`. Plan and GitHub issues first,
  then build from the issues.

## Progress

```
- [x] A. Discovery: brief drafted from the repo (owner's story still to come)
- [x] B. Research: reel and kushdeveloper.me inspected; recommendation written
- [x] C. Direction: three territories, recommendation A "After Hours"
- [ ] ◆ Checkpoint 1: creative direction approved
- [ ] D. Design and preview: storyboard frames, type and colour tests, tear + journey prototype
- [ ] ◆ Checkpoint 2: representative design and interactive preview approved
- [ ] E. Production: vertical slice, then every beat
- [ ] F. Critique and QA
- [ ] ◆ Checkpoint 3: owner authorises launch (the button goes live only then)
```

## Confirmed requirements (owner, 2026-12-11)

- "Creative POV" replaces "Pause motion" in the hero and opens `/creative`.
- `/creative` must feel totally different from the main site: colours, fonts, experience.
- One bold colour as the whole background, like the reel's orange. No white, black or
  AI-purple/blue. Noise and texture welcome.
- Free and outsourced assets are fine; the owner can fetch assets we can't.
- Work runs from GitHub issues.

## Decisions

| ID | Decision | Date | By |
| --- | --- | --- | --- |
| D-01 | `/creative` gets its own root layout (route groups): no shared header, footer, fonts or CSS | 2026-12-11 | Owner's requirement, implemented by Claude |
| D-02 | "Pause motion" moves into the site menu instead of being removed: it's the WCAG 2.2.2 control for the marquee and rotator | 2026-12-11 | Claude (to confirm) |
| D-03 | The Creative POV button ships with `/creative`, not before. The work stays on the `creative-pov` branch until launch | 2026-12-11 | Claude (to confirm) |
| D-04 | One real-time 3D object, built procedurally; the rest in 2.5D | 2026-12-11 | Proposed |

## Content we need from the owner

1. **Milestones:** 6-10 moments with month and year and a line each. Examples of the kind: first code, first proposal job, first freelance site, Kosh's launch. Say which ones are fine to make public.
2. **Portrait:** one photo you're happy to have public.
3. **Handwriting:** 10-15 short notes on white paper in black pen, photographed flat.
4. **Optional, only if they're real:** books that shaped you, and music you work to.
5. **Direction:** A, B or C in `brief.md`, and whether sodium amber is the right colour.

## Technical setup

- Routes: `app/(site)/…` is the main site and `app/(creative)/creative/…` is the creative
  world. Each has its own root layout, so moving between them is a full page load.
- three.js, react-three-fiber and drei will be added only under `(creative)`.
- Reference devices: a mid-range Android phone, a laptop with integrated graphics, a recent
  iPhone. Budgets are in [assets.md](assets.md).

## Evidence and next action

- **Built on `creative-pov` (2026-12-11), not committed:** #5 (Creative POV link in the
  hero; Pause motion in the menu) and #6 (route groups, `/creative` root layout with
  placeholder page, `global-not-found.tsx`).
- **Tested (2026-12-11, production build in the desktop app's browser at desktop and 375 px):**
  - `pnpm lint` and `pnpm build` pass.
  - `/`, `/resume` and `/writing/kosh-ui` keep their header, footer and OG image.
  - Unknown URLs return a 404 in the main site's look.
  - `/creative` loads one stylesheet, with none of the main site's tokens, and is `noindex`.
  - The Pause motion switch in the menu sets and restores the stored preference.
  - No three.js anywhere yet.
- **Not tested:** real phones; Lighthouse; screen readers.
- **Known gap:** coming back to `/` from `/creative` replays the hero loader, a full page load. Fix it in #13.
- **Capabilities here:** web yes · browser inspection yes · terminal yes · image generation
  no · 3D tooling: none installed (gltf-transform via npx on demand).
- **Next action:** owner answers the checkpoint 1 questions, then the tear + journey
  prototype issue.
