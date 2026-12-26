# Richabh — Portfolio 2027

[Visit the portfolio](https://richabh.com). Rishabh Shukla’s selected work, motion experiments and writing.

![Portfolio homepage with the Richabh wordmark and orange star](docs/screenshots/home-desktop.png)

## Run locally

Use Node.js 22 or newer and pnpm. From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Run `pnpm lint` and `pnpm build` before publishing. Once it's live, `pnpm check:seo https://richabh.com` checks the metadata, redirects and sitemap, and `pnpm check:creative https://richabh.com` checks `/creative`'s download budgets and fallbacks in your installed Chrome.

## Explore the portfolio

- **Selected work** uses real screens from Kosh UI, Life OS, Poocho and the previous portfolio. Browse with the arrows, swipe horizontally or focus a gallery and use the arrow keys. Captions and ordering live in `lib/project-galleries.ts`.
- **[Writing](https://richabh.com/writing)** lists the case studies on this site ([Kosh UI](https://richabh.com/writing/kosh-ui), [Life OS](https://richabh.com/writing/life-os) and [Poocho](https://richabh.com/writing/poocho)) and posts published elsewhere. The Kosh UI case study’s sample dashboard uses the [MIT-licensed Flow Number](https://github.com/richabh-exe/kosh-ui), included with its license in `components/kosh`.
- **Lab** includes Weight, Spring and Ripple. Each experiment has a keyboard interaction and two adjustable settings in `components/lab`.
- **Motion** follows the operating-system preference and the visitor’s pause switch. The case study also lets visitors compare the reduced-motion presentation.
- **Contact** posts through a same-origin rewrite to the owner’s existing public Life OS enquiry endpoint. The endpoint applies its existing validation and rate limits. Messages carry the source `portfolio-2027`. Delivery errors preserve the form and offer an email draft.
- **[Résumé](https://richabh.com/resume)** is available from About and includes a print layout for saving a PDF.
