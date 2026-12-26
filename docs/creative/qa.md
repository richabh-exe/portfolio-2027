# Checks: /creative

**Last run:** 2026-12-26, local production build, desktop Chrome on a Windows laptop.

Run them again with the site built and started on port 3002, or against the live site:

```
pnpm check:creative
pnpm check:creative https://richabh.com
```

It takes one to two minutes, blocks analytics, and needs only an installed Chrome.

## Budgets

| What | Budget | Measured |
| --- | --- | --- |
| JavaScript before 3D | 180 KB | 163 KB |
| 3D code | 250 KB | 152 KB |
| Fonts | 90 KB | 59 KB |
| Images | 1 MB | 44 KB |
| Main content on a slower phone, simulated | 2.5 s | 1.3 to 2.3 s in 7 runs |
| Scrolling on the laptop | 60 fps | 60 fps |

Measured with PostHog included, using a dummy token. It loads after the page
([#27](https://github.com/richabh-exe/portfolio-2027/pull/27)), so its 130 KB isn't in the first row.

The slower phone is a 390 px screen with the processor slowed 4 times, 150 ms of delay and
1.6 Mbps. It is a stand-in, not a real phone, and it moves with how busy or warm the laptop is.
The main content is the opening poster. It has to arrive before the scripts do, because starting
the page then holds up painting. So it is 40 KB, and the page asks for it with the first files.
The check fails if it goes back to waiting for the stylesheet.

## What happens when something is missing

Each case is forced in a real browser. Every chapter then has to be on screen, readable and
have something to use.

| Case | What the visitor gets |
| --- | --- |
| No JavaScript | An ordinary scrolling page with all seven chapters, links to the case studies and the email address. Controls that need a script are hidden. |
| No WebGL | The opening poster, all chapters, and the project screens in a gallery |
| The 3D file or the poster doesn't load | All chapters, with no picture |
| Graphics lost while inside a project | Back outside on the poster. The scene returns by itself when the browser restores it, and projects open again. |
| Motion paused on the main site | Paused here too. The scene stops drawing. “Resume motion” in the menu is remembered on both. |
| Reduced motion in the system settings | The same, with no CSS animation running |

## Without a mouse

- **Keyboard:** every control has a name and a visible focus ring. The arrow keys change chapter,
  Enter goes into a project and Escape comes out. Quick presses add up, on the keys and on Next.
- **Turning the computer:** drag it, or press “Drag me!”. With motion off, each press shows the
  next side.
- **Drawing on the glass:** “Draw one for me” does it without a pointer.
- **Touch:** dragging the computer and tapping “Drag me!” both work, and swiping up on the computer
  goes to the next chapter.

## The Kosh UI case study

It shares the rolling number with this page. The build once put both pages' fonts in one
stylesheet, so the case study downloaded fonts it never shows. `cssChunking` in `next.config.ts`
keeps them apart, and the check fails if they merge again.

## The homepage's Lighthouse score

Mobile performance on the live site was 96 to 100 in eight runs of
[PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Frichabh.com%2F&form_factor=mobile)
on 2026-12-26, with a median of 100. Accessibility was 97 once and 100 otherwise. Best practices
and SEO were 100 every time.

Use PageSpeed Insights for this, not Lighthouse on the laptop. The same page scored 61 to 79 there.
That was an older version (12.8.2 against 13.9.0), and it slows the laptop's processor four times
over, however slow it already is.

## Not checked yet

- A real mid-range Android phone: load time, and 30 fps while scrolling.
- A screen reader.
- Safari and Firefox.
