import Image from "next/image";
import { CommitDemo } from "@/components/work/commit-demo";
import { CaseStudy, Code } from "@/components/writing/article";
import { writing } from "@/lib/content";
import { galleries } from "@/lib/project-galleries";
import { caseStudySeo, pages } from "@/lib/seo";

const liveWall = galleries.kosh[0];

const { metadata, jsonLd } = caseStudySeo("koshCaseStudy", {
  name: "Kosh UI",
  image: {
    url: liveWall.image.src,
    width: liveWall.image.width,
    height: liveWall.image.height,
    alt: "Kosh UI live wall: one push updates the commit total, the delta and the weekly chart.",
  },
  about: {
    "@type": "SoftwareSourceCode",
    name: "Kosh UI",
    url: "https://koshui.dev",
    codeRepository: "https://github.com/richabh-exe/kosh-ui",
  },
});
export { metadata };

/* From components/kosh, the copy of Kosh UI this page runs. Keep them in step. */
const rollCode = `const forward = (digit - reel.digit + 10) % 10;
const step = trend < 0 ? forward - 10 : forward;
const next = reel.pos + step;`;

const calmestCode = `return [prop, app, os]
  .filter((v) => !!v && v !== "auto")
  .reduce((a, b) => (rank[a] < rank[b] ? a : b));`;

const installCode = `npx shadcn@latest add @kosh/flow-number`;

const usageCode = `import { FlowNumber } from "@/kosh/flow-number/flow-number";

<FlowNumber data={commits} minChars={6} />`;

export default function KoshCaseStudy() {
  const { published, updated } = pages.koshCaseStudy;
  const focus = galleries.kosh[2];
  return (
    <CaseStudy
      name="Kosh UI"
      headline={writing.koshCaseStudy.title}
      published={published}
      updated={updated}
      jsonLd={jsonLd}
      lead="I built Kosh UI for the moment a number changes while you’re looking at something else. Try pushing a few commits and watch what happens to today’s column."
    >
      <CommitDemo />
      <div className="reading-body">
        <h2>One event, three readings</h2>
        <p>A commit push adds to the year’s total, changes today’s bar and has a size of its own. Showing those values in isolation makes the reader do the arithmetic. In this example the same push updates all three together. The delta tells you how much arrived, even if you missed the movement.</p>
        <h2>Keep the stable digits still</h2>
        <p>I designed and built Flow Number as a set of digit slots. When 1,286 becomes 1,289, only the units digit needs to roll. Try a second push to cross a tens boundary. The comma and the unchanged digits keep their places, so your eye has a steady point of reference.</p>
        <h2>How a digit rolls</h2>
        <p>Each digit is a window, one line tall, onto a vertical reel that holds 0 to 9 three times over. The reel rests on the middle copy, so there is always room to roll either way. A rising number rolls up, through 9 and back to 0. A falling one rolls down.</p>
        <Code label="How a digit picks its next position">{rollCode}</Code>
        <p>A roll takes 300 milliseconds. Each digit starts 20 milliseconds after the one to its right, so your eye follows the carry. When it lands, the reel hops back to the middle copy with no transition, ready for the next change.</p>
        <p>The slots are counted from the right. When 999 becomes 1,000, the units digit is still the units digit, so it keeps its reel and the new places appear on the left.</p>
        <h2>Read it with motion off</h2>
        <p>Turn on reduced motion in the sample and push again. The total updates in place. The delta and the final bar still carry the meaning. The counter also exposes the formatted number as text for screen readers.</p>
        <p>The setting can come from the component, the app or the operating system. The calmest one wins, so no component can override someone’s request for less movement.</p>
        <Code label="How the calmest motion setting wins">{calmestCode}</Code>
        <p>There are two calm levels. At reduced, nothing moves and a changed digit only flashes its colour. At none, which the sample uses, even the fade is off, so the digits that changed keep that colour until the next update. Switching motion off shouldn’t switch information off.</p>
      </div>
      <figure className="article-image"><Image src={focus.image} sizes="(min-width: 960px) 900px, 90vw" alt="Focus journal showing weekly focus minutes as a number, a bar chart and a goal ring." /><figcaption>The same visual language applied to minutes of focused work.</figcaption></figure>
      <div className="reading-body"><h2>What shipped</h2><p>Flow Number is one of 29 free, MIT-licensed components in Kosh UI. The live wall lets you compare different readings of the same event, and the library is listed in shadcn’s registry directory, so one command installs a single component.</p>
        <Code label="Install Flow Number">{installCode}</Code>
        <p>The files land in your project as source you own. Pass it a number and it handles the rest. <code>minChars</code> reserves room for growth, so a longer number never shifts the layout.</p>
        <Code label="Use Flow Number">{usageCode}</Code>
        <div className="flex flex-wrap gap-6"><a className="editorial-link" href="https://koshui.dev">Explore the live wall ↗</a><a className="editorial-link" href="https://github.com/richabh-exe/kosh-ui">Browse the source ↗</a></div>
      </div>
    </CaseStudy>
  );
}
