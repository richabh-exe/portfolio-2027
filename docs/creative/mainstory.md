# The Night Treasury: main story

The story and every screen of richabh.com/creative, in the order a visitor lives through it.

**Status:** draft 1 for the owner, 2026-12-12.

**How to read it:** each chapter says what the visitor sees, moment by moment; what they can do with a mouse, a finger or a keyboard; what moves and how; what they hear, if sound is on; how it adapts to a phone; and what it needs from you.

Timings are in milliseconds. "Ease out" means fast at the start and gentle at the end.

**Facts:** every fact about you comes from two places: your own words in chat (2026-12-11 and 12), and the records Life OS marks as public (profile, roles, achievements, skills, education). Anything I couldn't confirm is marked **[confirm]**.

---

## 1. Who this is about

What's true, and where it comes from:

- **Name:** Rishabh Shukla, who goes by Richabh online. Lives and works in Lucknow (Life OS profile).
- **Education:** a diploma in computer science and engineering from Government Polytechnic Mohammadi (Life OS).
- **Work history:**
  - June 2023 to May 2024: outbound sales to US staffing and IT buyers, meaning calls and email sequences during US hours, which is night in Lucknow (Life OS role).
  - June 2024 to now: writes US public-sector proposals end to end. Ten-plus contract awards contributed to. He's the person short-deadline bids and missing solicitation documents get handed to (Life OS profile).
- **Builds tools for the work:**
  - An RFP tracker that management adopted as the standard across every team.
  - An AI-assisted drafting workflow that takes ten-plus hours a week out of manual writing (Life OS achievements).
- **Builds for the web:**
  - Kosh UI, an animated React component library.
  - Life OS, his own operating system for life and work.
  - Poocho, anonymous questions turned into story cards.
  - This portfolio.
- **His own words:**
  - Follows stoic rules.
  - Tracks his finances.
  - Always turns a skill into money, and the money into the next skill.
  - "A curious being."
  - Uses Claude day and night.
- **Kosh:** कोश means treasury, or a store of words. He named his component library after it. **[confirm the meaning you intended]**

## 2. The lore

**The premise.** Every stoic keeps accounts. Seneca told his friend to balance life's books every evening. Rishabh does it literally: he tracks money, time, skills and days, and he built Life OS to hold the ledger.

He also runs a loop: learn a skill, earn with it, spend the earnings on the next skill. Sales paid for proposals. Proposals paid for code. Code paid for motion. Motion paid for Kosh.

`/creative` is the treasury where that loop is kept: the Night Treasury, because most of it was earned after dark, on US hours, with an AI in the next tab.

**The rules of the world.** These hold on every screen, so the place feels consistent:

1. **The world is gold light.** The whole site is amber-gold with film grain. It's the colour of the treasury and of Lucknow's sodium streetlights at night. There's no white page and no black page.
2. **The coin.** One coin carries the visitor through the site. It loads the site, rolls along the journey, and flips you back to daylight at the end. Its face is stamped with ऋ, the first letter of ऋषभ.
3. **Jali geometry.** When you touch something precious, a lattice of fine triangles lights up on it, like the stone jali screens of Lucknow's Bara Imambara. It's our version of the geometric shimmer on Igloo's objects, rooted in your city.
4. **Two columns.** Everything shown has a cost and a return, like a ledger. A project shows what it cost (nights, a skill) and what it earned. This is the site's tone of voice: honest, a little wry, stoic.
5. **Objects, not photos.** You don't need to be photographed. The story is told through things you made and the objects of your life. (Why not Pinterest: see 8.3.)

**The arc in one paragraph.** A coin rolls in and the room turns to gold. Your work floats in front of you, slowly turning, and you can pick any piece up and step into it. Scroll down and the coin rolls along the road that paid for it all, from cold calls to components. Then you read the evening review: who he is, by lamplight, the words turning to gold as your cursor passes. You open a cabinet of small curiosities. At the end, a little amber device sits on the desk; you pick it up, turn it over and press its buttons to reach him. The books are balanced, the coin flips, and it's daylight again.

---

## 3. Things that stay on screen

### 3.1 The frame

- **Top left: the mark.** A small gold coin stamped ऋ, then "Richabh" in the display face. Clicking it scrolls to the top, and the coin turns once (400, ease out). Keyboard: it's a link.
- **Top right, three controls, each a real button or link:**
  - **Sound:** "Sound off" or "Sound on". Off by default; your choice is remembered.
  - **Motion:** "Pause motion" or "Play motion". It honours the main site's stored choice.
  - **Back to daylight ↗:** returns to the main site (see 5.9).
- **Bottom: the chapter rail.** A thin umber line with seven ticks, one per chapter, and the coin as the marker.
  - Hover or focus a tick to see the chapter's name. Click to jump there.
  - The coin rolls along the rail as you scroll, turning by the distance it travels, so it really rolls.
  - On phones the rail is hidden. A "Chapters" button opens the list instead.

### 3.2 The cursor

- The system cursor stays; we never hide it. Around it sits a soft pool of warmer light, about 260 px wide. It brightens the gold under it and is what gilds the text in chapter 4.
- **Touch:** no pool. The light follows the most recent touch and fades after 1.2 s.
- **Reduced motion:** the pool stays where you click instead of following.

### 3.3 Scroll

- Native scroll, smoothed lightly with Lenis. Smoothing is off for reduced motion and on touch devices.
- Chapters that pin (the vault, the road) say so with a small "keep scrolling" hint. Every pinned chapter can be skipped with the rail or by pressing End.

### 3.4 Sound (only after you turn it on)

| Moment | What you hear |
| --- | --- |
| The air | A quiet Lucknow night: distant traffic, a ceiling fan, an occasional koel |
| Coin roll and spin | A metal roll, then the rising whirr of a coin spinning down |
| Gilding | A faint shimmer |
| Drawers, pages | Wood and paper |
| The device | Soft clicks for its buttons |

All of it is CC0 or our own recordings. Volume is capped and the sound fades out when the tab is hidden.

### 3.5 Type and colour

- **Gold:** the field runs from #ffb648 under the light, through #f49a1f, to #d9770b at the edges, with grain on top.
- **Umber #2a1200:** all text and ink. It measures 8:1 against the field.
- **Deep vermilion #c8102e:** only on things you can press.
- **Fonts:**
  - A high-contrast Indian poster serif that also sets Devanagari, for display (candidate: Rozha One).
  - A sturdy text face (candidate: Mukta).
  - A typewriter mono for ledger numbers and dates (candidate: Courier Prime).
- None of these come from the main site.

---

## 4. Before the treasury: the switch on the main site

- **Where:** the "Creative POV" button in the main site's hero. It holds a small orange dot.
- **On click:**
  - The dot comes loose from the button and drops, with a small bounce, onto the hero's bottom rule. 0 to 450, spring.
  - It rolls right along the rule toward the screen edge. 450 to 900.
  - The page dims about 6% toward warm. The browser then navigates to `/creative`, which opens on exactly the same frame as the next chapter, so the switch feels like one shot.
- **Middle-click and Ctrl/Cmd-click** open a new tab as normal, with no animation.
- **Reduced or paused motion:** the button fades the page to gold over 300, then navigates.

---

## 5. The chapters

### 5.0 Chapter 0: The coin (loading)

- **Purpose:** the reveal. It shows the site loading honestly while setting the rule that the coin carries you.
- **What you see, beat by beat:**
  1. **0 ms.** The paper colour of the main site, as if you never left. One small gold dot sits low on the left: the coin, seen edge-on, about 14 px.
  2. **0 to 1,400 ms.** The coin rolls right along an invisible floor, about a third of the way across. It catches the light as it turns, a thin bright rim and then its face. Beneath it, a mono counter in umber counts real loading progress from 00 to 100.
  3. **1,400 ms until loading finishes.** The coin stops rolling and spins on its edge like a coin set spinning on a table. The spin speeds up and its wobble tightens as it settles; the faster it whirrs, the closer the site is to ready. If loading is quick, this lasts at least 600 ms. If it's slow, it keeps whirring, never frozen.
  4. **At 100.** The coin falls flat with a soft clink (sound on only). It lands face up, the ऋ stamped on it catching the light.
  5. **+300 ms.** The camera dives toward the coin's face. The coin grows past the edges of the screen until its gold becomes the whole world. 900 ms, ease in-out.
     - The ऋ stamp swells too, and the last thing to leave the screen is the shape of the letter, sliding off to the right.
     - The paper is gone. Everything is gold, with grain. This is your "yellow circle takes over the whole screen".
  6. **+1,200 ms.** The vault (chapter 1) rises into the gold.
- **What you can do:** nothing is required. Any key, click or scroll skips to beat 5 once loading has finished. Before that it waits, but never looks stuck.
- **Honesty:** the counter follows real loading (fonts, the 3D chunk, the first textures) and never fakes progress. A hard 8 s limit reveals the page even if something is still loading; the late pieces fade in when ready.
- **Phone:** the same, at a smaller scale. The coin rolls across the lower third.
- **Reduced or paused motion:** no roll and no dive. A still coin, the counter, then a 400 ms crossfade to gold.
- **No WebGL:** the coin is drawn as an SVG, rolls with CSS, and the gold field is a CSS gradient with a grain image.
- **Build:** the 3D coin is procedural, a cylinder with a knurled rim and a stamped face (a normal map of ऋ that we make). It's the same scene and canvas used for the rest of the site, so nothing reloads.

### 5.1 Chapter 1: The vault (hero)

- **Purpose:** your work, first. Real, 3D, turnable, clickable through to the live thing.
- **The picture:**
  - Behind everything, very large and soft, "Richabh" is pressed into the gold like an embossed seal. You see it as light and shadow, not as ink.
  - In front of it, four artifacts float on a slow ring, like treasure on a turntable. Each is a real 3D object, one per project, in one consistent hand-made style (see 6):

| Artifact | Project |
| --- | --- |
| A wooden type-case of small drawers, one half open with a live component glowing inside | Kosh UI |
| A red cloth-bound ledger tied with string | Life OS |
| A folded paper slip with a question mark, edges a little worn | Poocho |
| The orange star from the main site, cast in gold | richabh.com |

- **The ring:**
  - It turns by itself, one full turn in about 40 s.
  - The artifact in front is larger, closer and in focus. The others drift back, smaller, slightly blurred and dimmer.
  - Every artifact comes round again, so the projects "keep coming back", as you asked.
- **The caption:**
  - Under the front artifact a caption card sits in HTML: the project name in the display face, then the year **[confirm]**, then one line.
  - Then the ledger line in mono, for example "Cost: 4 months of nights. Earned: a component library people install."
  - Then two actions: "Step inside" and "Open live ↗".
  - The caption changes as the ring turns: the old text fades down 150, the new fades up 250.
- **The camera follows your cursor gently** (our version of Igloo's moving camera): up to 4° of orbit and 2% of drift, with 600 ms of lag, so it feels like a heavy camera on a tripod.
- **Hovering an artifact:**
  - The jali lights up: fine triangles bloom across its surface from the point under the cursor, about 300 ms to spread, glowing a paler gold, then fading 500 after you leave.
  - The artifact tilts toward you about 8° and lifts.
  - The ring slows to a stop while you're on it.
  - The cursor shows a pointer, and a small label floats next to it: "Kosh UI · click to step inside".
- **Dragging:** grab the ring anywhere and throw it. It spins with your hand and carries on with inertia, then settles so the nearest artifact faces you (spring, 900).
- **Keyboard:**
  - Each artifact is also a real button in an HTML list over the canvas.
  - Tab moves between them; the ring turns to bring the focused one to the front (600, ease out).
  - Enter steps inside. Left and right arrows turn the ring one step.
- **Stepping inside (click, or Enter):**
  1. The other artifacts fall back into the gold and fade (400).
  2. The chosen artifact flies to the centre and opens: the type-case drawers slide out, the ledger opens, the slip unfolds, the star turns to face you (700).
  3. Out of its open middle, a window grows to fill most of the screen with a gold frame. Inside it is the live project (800, ease in-out). See 7 for what each window holds.
  4. A close button and Esc bring you back. Everything reverses, and the ring resumes where it was.
  5. The URL changes to, for example, `/creative/work/kosh-ui`, so Back works and the view can be shared.
- **Scrolling past the vault:** the ring tilts away and sinks below the frame like a turntable seen from above (scroll-scrubbed). The embossed name stays a moment longer, then the coin reappears at the left edge. It's going for a roll.
- **Phone:**
  - The ring becomes a swipeable carousel of the same 3D artifacts, one at a time, with dots underneath.
  - Swipe to turn. Tap the artifact to step inside.
  - The jali appears where you touch.
  - The live window is full-screen with a close bar.
- **Reduced or paused motion:** the ring doesn't turn by itself, and arrows still turn it, with a crossfade. The camera doesn't follow the cursor. The jali still appears, without the spreading animation.
- **No WebGL:** a row of four illustrated cards (renders of the same artifacts, made in the build), with the same captions and actions.
- **Accessibility:** the list of projects, their captions and their links all exist in HTML. The canvas is decoration.
- **Needs from you:** the year and the one-line "cost and earned" for each project.

### 5.2 Chapter 2: The road (how each skill paid for the next)

- **Purpose:** the journey, as the loop of learning, earning and spending.
- **The picture:**
  - The section pins. Scrolling down now moves you sideways along a long road of gold, left to right.
  - The coin rolls along the road with you. It really rolls, with its rotation matched to the distance.
  - At each station it passes, a milestone stands up out of the ground like a stamped bronze plaque. When the coin reaches a plaque, the plaque tips up to face you (500, spring) and its engraving fills in like ink soaking into paper.

| Station | Date | What it says | Ledger line |
| --- | --- | --- | --- |
| 1 | **[year, confirm]** | Diploma in computer science and engineering, Government Polytechnic Mohammadi | "Cost: [confirm]. Earned: the basics, and the itch." |
| 2 | June 2023 | Outbound sales to US buyers: calls and emails while Lucknow slept | "Cost: sleep. Earned: nerve, and the first salary I spent on learning." **[confirm wording]** |
| 3 | June 2024 | Proposal writer for US public-sector bids. Ten-plus awards contributed to | "Cost: deadlines nobody wanted. Earned: the habit of answering exactly what was asked." |
| 4 | **[date]** | The tracker every team adopted, and an AI drafting workflow that saves ten-plus hours a week | "Cost: weekends. Earned: time back, every week." |
| 5 | **[date]** | First code for the web: Next.js, TypeScript, Supabase | "Cost: [confirm]. Earned: a new trade." |
| 6 | **[date]** | Kosh UI, Life OS, Poocho | "Cost: nights with Claude. Earned: things that are mine." |
| 7 | Now | The next skill, still unpaid for **[confirm what's next]** | "Cost: to be decided. Earned: to be decided." |

- **The line underneath:** a thin path drawn behind the coin, the coin's own trail, ties the stations together. Between stations it loops once where the story turned: sales to proposals, proposals to code.
- **Scale:** dates are set in the mono face along the road's bottom edge, like a ruler. The current year is bolder.
- **Cursor:** the camera leans slightly toward where you point (2°). Hovering a plaque raises it a little and lights its jali edge.
- **Leaving the road:** the coin rolls off the right edge, the pin releases, and the page settles into the evening review.
- **Phone:** no pin and no sideways scroll. The road turns vertical, the coin rolls down the page, and plaques stand up as they enter the centre of the screen.
- **Reduced or paused motion:** the stations are a vertical list of plaques with no rolling coin, and each engraving is already filled in.
- **No WebGL:** the same vertical list in HTML and CSS.
- **Accessibility:** it's an ordered list in the HTML, one item per station.
- **Needs from you:** the dates and the ledger lines; I've drafted lines for you to rewrite.

### 5.3 Chapter 3: The evening review (about you)

- **Purpose:** to get to know you, in your voice, at night.
- **The setting:** the gold dims to a warmer, lower amber; the lamp is on. The text sits large on the page, about 44 to 64 px, in umber ink, like a journal written by hand in a good notebook. Seneca's evening review is the frame: three entries, asked of himself each night.

**Entry 1: "What was in my control today?"**

> A short paragraph on the dichotomy of control, in his words. For example: "The deadline wasn't. The draft was. I've learned to spend myself only on the second kind of thing." **[your words]**

**Entry 2: "What did I earn?"**

> Curiosity and the loop. For example: "I keep my accounts: money, time, skills. Every skill I learn has to pay for the next one. So far, they have." **[your words]**

**Entry 3: "What did it cost?"**

> Honesty and the night. For example: "Most of this was built after midnight, in Lucknow, arguing with an AI until something worked. I'd pay it again." **[your words]**

- **Gilding, the cursor effect you asked for:**
  - As the cursor moves over the text, the words under the lamp-pool turn from umber ink into gold leaf: a metallic gradient with a moving glint and a faint emboss.
  - Words keep a little of the gold for 1.5 s after the light moves on, like warmth fading.
  - It's done with a shader: the text renders into a WebGL texture that knows each letter's shape, and the cursor's light mixes ink into gold leaf with a noise-driven edge, so the gilding looks painted, not masked.
  - The HTML text underneath stays selectable and readable for screen readers.
- **Touch:** there's no cursor, so the gilding sweeps through each line as it crosses the middle of the screen while you scroll.
- **Reduced motion:** no glint movement. Words gild as they cross the middle, then stay gold.
- **Small marginalia:** beside the entries sit three tiny stamped notes in mono:
  - "Location: Lucknow, 26.85° N."
  - "Time: [live local time]."
  - "Currently: [one line, confirm]."
  - The live time is real and ticks.
- **Needs from you:** the three entries in your own words (I'll edit with you), and which stoic rules you actually live by.

### 5.4 Chapter 4: The cabinet of curiosities (play)

- **Purpose:** proof that you're curious, and something to play with.
- **The picture:** a cabinet of small glass-fronted boxes set into the gold, each holding one live experiment. Hovering a box warms its glass; clicking opens it to full size, and the experiment runs.
  - Weight, Spring and Ripple come from the main site's Lab, restyled for this world.
  - Two new ones fit the lore:
    - **"Flip a coin":** the ऋ coin, flipped with a drag, with real physics.
    - **"Balance":** a small scale. Drop skills on one side and the hours they cost on the other.
- **What you can do:** each experiment works with a pointer, touch and the keyboard. Esc closes a box.
- **Phone:** the boxes are a two-column grid, and each opens full screen.
- **Reduced motion:** experiments don't run until opened.
- **Needs from you:** whether you want this chapter at all. It's optional; the site works without it.

### 5.5 Chapter 5: The device (contact)

- **Purpose:** you asked for a 3D object to pick up, turn and use to get in touch. This is it.
- **The object:** a small handheld device in amber-gold plastic, original to this site. It's not a copy of the Playdate or any real product; we design our own shape so nobody's design is borrowed. It has:
  - A rounded body.
  - A small screen with a soft glow.
  - A four-way D-pad on the left.
  - Two round buttons, A and B, on the right.
  - A ridged dial on the side.
  - The ऋ mark embossed on the back.
- **The picture:** the device sits on the gold in the centre of the screen, tilted toward you, with a soft contact shadow under it. The screen shows a menu in a pixel-mono font:

```
WRITE TO ME
COPY EMAIL
LINKEDIN
GITHUB
X
PEERLIST
```

- **What you can do:**
  - **Grab and turn:** drag anywhere on the device to rotate it in any direction, with weight and inertia. Let go and it slowly drifts back to face you (spring, 1,200). The cursor shows "grab" on hover and "grabbing" while you hold.
  - **Hover the device:** the jali pattern lights up across its shell under the cursor, like Igloo's triangles.
  - **Press the buttons:** they're real buttons. Each pushes in 1.5 mm with a click (sound on) and a small screen flash.
    - The D-pad moves the selection up and down the menu.
    - A selects.
    - B goes back.
    - The dial scrolls the menu too: drag it, or use the mouse wheel over it.
  - **Choosing an item does a real thing:**
    - **WRITE TO ME:** the screen becomes a tiny letter. A real HTML form slides up beside the device: name, email, note, Send.
      - On Send, the note goes to the same contact endpoint the main site uses.
      - The device screen shows "SENT ✓" only when the server says so.
      - If the server fails, it shows "NOT SENT. TRY AGAIN, OR COPY EMAIL", and the form keeps what you typed.
    - **COPY EMAIL:** copies work@richabh.com. The screen shows "COPIED" and a small toast confirms it.
    - **LINKEDIN, GITHUB, X, PEERLIST:** a portal, our version of Igloo's links section.
      - The screen's light pours out as hundreds of gold particles. They swirl into the shape of that network's initial, hold for 400, then fly into the screen like water down a drain.
      - The link opens in a new tab. The particles flow back out and the menu returns.
- **Keyboard:**
  - The device's buttons are real `<button>` elements in an HTML layer that matches their positions.
  - Arrow keys work the D-pad; Enter is A; Esc is B.
  - Tab reaches every button and every menu item. The menu is also a plain list of links next to the device.
- **Phone:** the device is larger and slightly rotated. One finger turns it. Tapping the buttons works as on desktop, and the menu list sits below the device.
- **Reduced or paused motion:** no inertia and no particles. Choosing a link opens it directly.
- **No WebGL:** a flat illustration of the device with the same working menu in HTML.
- **Build:** this is the most detailed model. Options are in 8.1.

### 5.6 Chapter 6: Balancing the books (ending)

- **Purpose:** close the ledger, then the way home.
- **The picture:** the last screen is a single ledger page, set in mono, totting up your visit. Every number is real:

| Line | Value |
| --- | --- |
| Time spent here | 4 min 12 s |
| Projects opened | 2 |
| Coins flipped | 3 |
| Balance | You decide. |

- Underneath, in the display face: "Thank you for the trade."
- Then the "Back to daylight" button, large, with a small coin beside it.
- **Back to daylight:**
  1. The coin flips: a full turn in the air.
  2. As it lands, its gold drains out of the screen into the coin, the reverse of chapter 0. The page under it is the main site's paper (800).
  3. The browser navigates to the main site, which opens without its loader, so you return straight to the hero.
- **Footer below:** links to the main site, the source code on GitHub, the credits (fonts, sounds, textures and their licences), and a line on how the site was made.

### 5.7 The 404 inside /creative

- **The picture:** the coin rolled away. An empty gold floor, a faint trail ending at the right edge, and the line "This page rolled off somewhere."
- **The way out:** a link back to the vault. The trail is animated unless motion is paused.

---

## 6. The artifacts: one hand, one style

Everything in 3D shares one look, so nothing feels assembled from different shops:

- **Shapes:** chunky, slightly rounded forms; no razor edges. Like good desk objects photographed at night.
- **Materials:**
  - Real, physically based: wood with grain, cloth with weave, worn paper, brushed brass, satin plastic.
  - Textures come from CC0 libraries such as Poly Haven, or are drawn by us. Pattern images from Pinterest are not used (see 8.3).
- **Light:** one warm key light from above, like a streetlight through a window, plus soft bounce from the gold.
  - Lighting is baked into the textures wherever objects don't move, which looks richer and runs faster.
  - Contact shadows sit under every object.
- **The jali:** a shared shader on every artifact.
  - A triangle lattice in the surface lights up near the cursor and fades out.
  - On phones it lights where you touch.
- **Detail you only see when you turn them:**
  - The ledger's string is knotted.
  - The type-case drawers have tiny brass labels.
  - The Poocho slip has a faint fold line.
  - The device's back has the ऋ and a serial number: the date the site launches.

---

## 7. Stepping inside a project (the live windows)

| Project | What the window holds | Fallback |
| --- | --- | --- |
| Kosh UI | The live site, koshui.dev, inside the gold frame, fully usable, with "Open in a new tab ↗" in the frame's corner | If the site refuses to be framed, a scrolling recording of it plus the link |
| Poocho | The live app, poocho.vercel.app, in the same frame | Same as Kosh UI |
| richabh.com | The main site in the frame; a wink, the treasury holding the daylight | None needed: it's our own site |
| Life OS | Not the live app, which holds private data. A story page at `/creative/work/life-os` written as a ledger entry, explained below | n/a |

**The Life OS story page:**

- What Life OS is.
- How a thought travels from capture to the inbox.
- How the AI assistant can do work but can't mark anything done without your approval.
- Real screens with sample data only.

**Build note:** whether a live site can sit in a frame depends on its own headers, so I'll check each one before building. The windows are lazy: the live site loads only when you step inside.

---

## 8. Making it real

### 8.1 Where the 3D comes from

| Object | Plan | Why |
| --- | --- | --- |
| Coin | Procedural, in code | A simple shape, so code gives exact control |
| Ring artifacts and device | Modelled in Blender (free), textured with CC0 materials, lighting baked, exported compressed (GLB). I can drive Blender with scripts if you install it **[your OK]** | This is where Igloo-level quality lives; code-only boxes look cheap, as the last board proved |
| Fallback for the above | Buy or commission models, or start from CC0 models and restyle them | If my modelling doesn't meet the bar, we say so and change route |
| Jali, gilding, particles and gold field | Custom shaders | No assets needed |

### 8.2 What only you can give

1. The facts marked **[confirm]**: years, ledger lines, what's next.
2. The three evening-review entries in your own words, and which stoic rules you keep.
3. Your OK on the projects and their order, and on naming the contract work generically (no client or employer names unless you want them).
4. Whether chapter 4, the cabinet, stays.
5. Your OK to install Blender for the modelled objects.

### 8.3 Photos, and why not Pinterest

Pinterest images belong to the people who made them. Putting them on a public site can bring takedowns, and they'd make the site look like a mood board instead of yours. This story needs no photos of you. Where we want imagery:

- **Use:**
  - Our own renders of the artifacts.
  - CC0 textures and HDRIs (Poly Haven).
  - Free-licence photos (Unsplash, Pexels), only when a scene truly needs one.
- **Use Pinterest only as a private mood board** to show me a feeling.
- **If you ever want your likeness:** an illustrated portrait made from a couple of phone selfies by an illustrator. An AI-assisted one is also possible, but only if you're happy with it.

### 8.4 Igloo's mechanics, and ours

| Igloo Inc | The Night Treasury |
| --- | --- |
| Cursor over the igloo draws geometric triangle patterns | The jali lattice lights up on every artifact under the cursor |
| The camera moves with the cursor | The vault and the road lean toward the cursor, like a heavy camera on a tripod |
| Small geometric patterns on project blocks | Each artifact carries fine engraving that shows when turned |
| Scroll through portals that turn into links with particles | The device's link items pour into gold particles that form the network's initial |
| A real-time intro, not a video | The coin loader is real-time 3D, sized in kilobytes, not a video |
| Sound timed to particles | Coin, drawer and button sounds timed to motion, opt-in |
| Built and tuned in the browser with live tools | A tuning panel at `/creative?tune` for light, gold, grain, timing and camera |

### 8.5 Order of work (proposed)

1. **Look development:** the gold field, the grain, the coin, and one finished artifact, the ledger, lit and turnable. Judged on screen, not on paper.
2. **Chapter 0, the coin loader,** end to end, real loading included.
3. **Chapter 1, the vault,** with all four artifacts, the ring and the live windows.
4. **Chapter 5, the device:** the most complex object, and the one you asked for specifically.
5. **Chapters 2 and 3:** the road and the evening review (needs your words).
6. **Chapter 6, the 404 and sound.**
7. **Performance, accessibility and phone passes on every chapter,** then your launch decision.
