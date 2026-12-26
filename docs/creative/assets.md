# Assets, sourcing and budgets: /creative

**Last reviewed:** 2026-12-11

## The pragmatic verdict on 3D

From the reel's frames, only one object clearly needs real-time 3D: the handheld contact
device. It has shading, perspective and a cable. The shelf, turntable and flip-book are flat
or CSS-3D tricks: spines that slide out, a record spinning in a top-down image, a page turning
in perspective. That's good news, because those are cheap, sharp and accessible.

So the plan is:

- **One real-time 3D object** (the post box), built **procedurally** in three.js. It's a
  cylinder, a dome and a slot, so we need no download, no Blender and no licence question,
  and it keeps one consistent style.
- **Everything else in 2.5D:** DOM, CSS 3D, SVG and canvas. Pages, drawers, cards and tape.
- **Free libraries for materials, not models:** a CC0 paper or fibre texture and maybe a
  CC0 HDRI for the post box's reflections.

Mixing downloaded models from different libraries is the fastest way to make a site look
assembled. One hand, one style.

## Free sources, checked 2026-12-11

| Source | Licence | Formats | Use here | Note |
| --- | --- | --- | --- | --- |
| [Poly Haven](https://polyhaven.com) | CC0 | GLB, textures, HDRI | Paper and fibre textures, an HDRI for reflections | Best quality CC0 |
| [Kenney](https://kenney.nl) | CC0 | GLB/glTF | Unlikely; its style is toy-like | |
| [Quaternius](https://quaternius.com) | CC0 | glTF/GLB, FBX | Unlikely | |
| [Sketchfab](https://sketchfab.com) | Mixed, per model | GLB | Only CC0 or CC-BY with a credit, checked per model | Attribution varies |
| [NVIDIA SimReady](https://huggingface.co/datasets/nvidia/simready-assets) | CC BY 4.0 (dataset card) | OpenUSD (.usd/.usda) only | Not a fit | About 3,300 assets and 500 GB, built for robotics and industrial simulation. Needs USD-to-GLB conversion and a credit. |
| [Omniverse sample packs](https://docs.omniverse.nvidia.com/usd/latest/usd_content_samples/downloadable_packs.html) | Page says "free to use"; the governing licence was not confirmed | USD + MDL materials | Not a fit | Furniture and warehouse props; same conversion problem |

**Tools:** Blender is not installed here. gltf-transform isn't installed either, but it can
run on demand with `npx @gltf-transform/cli`. Neither is needed for the procedural plan.
If we later want a modelled hero object, Blender (free) plus gltf-transform is the pipeline:
export GLB, run `inspect`, then `optimize` with Meshopt and KTX2 or WebP.

AI mesh generators (Meshy, Tripo and similar) count as blockout only. Their topology, UVs
and licence must pass review before anything ships.

## Only the owner can supply

| ID | Asset | Why | Format we want |
| --- | --- | --- | --- |
| O-01 | Life milestones, 6-10, each with month and year and one line | The journey beat is built from them; nothing will be invented | A plain list in chat or a markdown file |
| O-02 | A portrait photo you're happy to have public | Hero duotone | Original phone photo, the larger the better, plain background helps |
| O-03 | Your handwriting: 10-15 short notes on plain white paper, black pen | Notes along the red tape and in the margins | Phone photos, flat and evenly lit |
| O-04 | Books that shaped you (optional) | Only becomes a shelf if the list is real | Titles and authors |
| O-05 | Music you work to (optional) | Only becomes a radio if you want it | Song or album names; audio is opt-in only |
| O-06 | Project screenshots | Already in `docs/project-images/` | Done |

## Live manifest: After Hours (checked 2026-12-26)

Everything the live `/creative` route loads. Nothing here needs a credit on the page: the only
third-party assets are the fonts.

| Asset | Source | Licence | Where it lives | Fallback |
| --- | --- | --- | --- | --- |
| Anton (display) | Google Fonts via `next/font` | OFL 1.1 | Self-hosted at build | Size-matched system font from `next/font` |
| Caveat (the labels that follow the pointer) | Google Fonts via `next/font` | OFL 1.1 | Self-hosted, fetched when a pointer first reaches the computer | Size-matched system font from `next/font` |
| “Drag me!” lettering, 6 KB | Caveat SemiBold, outlined | OFL 1.1 | `app/(creative)/creative/drag-me.svg` | The button keeps its name for screen readers |
| Manrope (text) | Google Fonts via `next/font` | OFL 1.1 | Self-hosted at build | Size-matched system font from `next/font` |
| Geist Mono (labels) | Google Fonts via `next/font` | OFL 1.1 | Self-hosted at build | Size-matched system font from `next/font` |
| Kalam (the slips inside Poocho, Latin and Devanagari) | Google Fonts via `next/font` | OFL 1.1 | Self-hosted, not preloaded | Size-matched system font from `next/font` |
| Opening poster, 100 KB | Our own render of the computer | Ours | `public/creative/after-hours.webp` | It is the fallback for no WebGL 2 |
| Social card, 123 KB (only apps that preview a link load it) | The opening poster, title and colours, laid out as a 1200 × 630 picture | Ours | `app/(creative)/creative/share-card.jpg` | The link shows as text |
| Star, 38 KB | Made by the owner (confirmed 2026-12-26) | Owner's own | `public/spark.webp` | None needed, decorative |
| Paper grain | SVG noise written in the stylesheet | Ours | `after-hours.css` | Flat colour |
| The computer, floppy and studio | Modelled in code with three.js | Ours | `machine.ts`, `materials.ts`, `stage.ts` | Opening poster |
| Three worlds and the wall of faces | Modelled in code with three.js | Ours | `worlds/{kosh,life,poocho,wall}.ts` | "View screens" galleries |
| Screen, label and writing textures | Drawn at run time on a canvas | Ours | `machine.ts`, `doodle.ts`, `worlds/` | Opening poster |
| Sound | Synthesised in the browser, opt-in | Ours | `sound.ts` | Silence |
| Project screens | Owner's screenshots | Owner's own | `docs/project-images/` | Alt text and captions |

What a first visit downloads, against the budgets further down (local production build, 1280 px
wide, 2026-12-26):

| Kind | Budget | Measured |
| --- | --- | --- |
| Images | 1 MB | 101 KB, the opening poster and the lettering |
| Fonts | 90 KB | 59 KB: Anton, Manrope and Geist Mono |
| 3D models and sound files | None planned | 0 KB, both are made in code |

`pnpm check:creative` measures these again. JavaScript, load time and frame rate are in
[qa.md](qa.md).

`public/creative/models/room.glb` (2.2 MB) and `figure.glb` (181 KB) belong to the earlier Re:
prototype. They are deployed but the live route never loads them.

If a downloaded or Blender model is ever added, run it through
`npx @gltf-transform/cli` (inspect, then optimize with Meshopt and WebP or KTX2), validate it and
list it here before it ships.

## First manifest (2026-12-11, superseded)

The plan before After Hours was chosen. None of the "Proposed" or "Needed" rows shipped.

| ID | Asset | Type | Source | Licence status | Use | Delivery | Budget | Fallback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-01 | Display face (candidate Rozha One) | Font | Google Fonts | OFL (confirm at install) | Headlines | WOFF2, Latin + Devanagari subset | 40 KB | System serif | Proposed |
| A-02 | Text face (candidate Mukta) | Font | Google Fonts | OFL (confirm at install) | Body | WOFF2, 2 weights | 50 KB | System sans | Proposed |
| A-03 | Handwriting | Image/SVG | Supplied (O-03) | Owner's own | Notes | SVG paths | 30 KB | Same text set in the text face | Needed |
| A-04 | Portrait | Image | Supplied (O-02) | Owner's own | Hero | AVIF + WebP, srcset | 120 KB at 1440 w | Name only | Needed |
| A-05 | Paper fibre texture | Image | Poly Haven or procedural noise | CC0 | Day page, grain | WebP, tiled | 60 KB | Flat colour | Proposed |
| A-06 | Post box | 3D | Procedural (code) | Ours | Contact | Code, no file | 0 KB model, scene JS only | SVG drawing | Proposed |
| A-07 | Project screens | Image | Supplied | Owner's own | Case files | AVIF + WebP | 80 KB each | Alt text | In hand |

## Budgets (measured results are in [qa.md](qa.md))

| What | Budget |
| --- | --- |
| Main site after this work | Lighthouse 95+ on all four, unchanged; no three.js in its JavaScript |
| `/creative` first load, before 3D | 180 KB of JavaScript gzipped, fonts 90 KB |
| 3D code (three.js and the scene) | Loaded after the page itself, 250 KB gzipped |
| Images on `/creative` | 1 MB total, lazy below the first screen |
| LCP on a mid-range Android over 4G | 2.5 s or less |
| Frame rate while scrolling | 60 fps on the laptop, 30 fps or better on the mid-range phone |

## Re: build assets (2026-12-12)

What the prologue and Chapter I's opening actually ship. All third-party assets are CC0:
no attribution is required, and the credits are listed here anyway.

| Asset | Source | Licence | Where it lives |
| --- | --- | --- | --- |
| Classic laptop, arm desk lamp, wooden table, plastic monobloc chair, brass pot (models) | Poly Haven (polyhaven.com) | CC0 | Inside `public/creative/models/room.glb` |
| Painted plaster wall, old mosaic floor (textures) | Poly Haven | CC0 | Inside `room.glb` |
| "Mannequin" with its sitting animations, from the Universal Animation Library (Standard) | Quaternius, via OpenGameArt | CC0 | `public/creative/models/figure.glb` (only the two sitting clips are kept) |
| Window grille, curtain, bid packet and binder clip, pen, rubber stamps, cutting-chai glass, rooftops, water tanks, cables, kite, dome, flag, neem | Modelled from code in Blender (`tools/creative/build_room.py`) | Ours | Inside `room.glb` |
| Afternoon ambience: traffic, ceiling fan, distant pressure horn | Synthesised in the browser (`components/creative/re/sound.ts`) | Ours | No files |
| Newsreader, Noto Serif Devanagari, Geist Mono | Google Fonts via `next/font` | OFL | Self-hosted at build |

### Rebuilding the room

1. Download the CC0 sources into one folder, laid out as the header of
   `tools/creative/build_room.py` describes:
   - `polyhaven/<id>/` holds the glTF at 1k;
   - `textures/<id>/` holds `Diffuse.jpg`, `nor_gl.jpg` and `Rough.jpg`;
   - `ual/AnimationLibrary_Godot_Standard.glb` is the Quaternius file.
2. Build and preview. This writes `room.glb`, `figure.glb` and a preview render:

   ```
   blender -b --factory-startup -P tools/creative/build_room.py -- <assets> <out> --render --with-figure
   ```

3. Compress both models. Keep `--palette false`, or the laptop's display material gets
   merged away and the solicitation can't be drawn on it:

   ```
   npx @gltf-transform/cli@4 optimize <out>/room.glb public/creative/models/room.glb --compress meshopt --texture-compress webp --texture-size 1024 --palette false
   npx @gltf-transform/cli@4 optimize <out>/figure.glb public/creative/models/figure.glb --compress meshopt --texture-compress webp
   ```

### Measured (local production build, compressed transfer sizes, 2026-12-12)

- **Main site:** no three.js anywhere in its JavaScript (checked).
- **`/creative` JavaScript:** 589 KB in total. Of that, the three.js chunk is 172 KB and loads only after the page is up.
- **Models:** `room.glb` 2.0 MB and `figure.glb` 83 KB.
- **Fonts:** 152 KB, over the 90 KB budget. Next step: subset Newsreader to the glyphs used.
- **Not measured:** Lighthouse, real phones, and frame rate on a mid-range Android.
