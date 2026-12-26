import { CaseStudy, Code, Screen } from "@/components/writing/article";
import { writing } from "@/lib/content";
import { galleries } from "@/lib/project-galleries";
import { caseStudySeo, pages } from "@/lib/seo";

const [askPage, trays, , cards] = galleries.poocho;

const { metadata, jsonLd } = caseStudySeo("poochoCaseStudy", {
  name: "Poocho",
  image: {
    url: trays.image.src,
    width: trays.image.width,
    height: trays.image.height,
    alt: "Poocho’s homepage: a sheet of ruled paper to write a question on, above an Inbox tray and a red Filtered tray.",
  },
  about: {
    "@type": "SoftwareSourceCode",
    name: "Poocho",
    url: "https://poocho.vercel.app",
    codeRepository: "https://github.com/richabh-exe/Ask-Me-Anything",
  },
});
export { metadata };

/* Condensed from lib/moderation.ts in the Poocho repository. */
const filterCode = `let keep = 1; // the chance that nothing is wrong
for (const signal of matched) keep *= 1 - signal.weight;

const score = 1 - keep;
const flagged = score >= limit || matched.some(alwaysFiltered);`;

export default function PoochoCaseStudy() {
  const { published, updated } = pages.poochoCaseStudy;
  return (
    <CaseStudy
      name="Poocho"
      headline={writing.poochoCaseStudy.title}
      published={published}
      updated={updated}
      jsonLd={jsonLd}
      lead={
        <>
          In Indian classrooms, a question travels as a <span lang="hi">पर्ची</span> (parchi), a folded chit passed from
          desk to desk. Poocho gives creators the same thing as a link: followers ask without signing, a filter reads each
          question first, and the answer goes out as a story.
        </>
      }
    >
      <Screen
        slug="poocho"
        image={askPage.image}
        preload
        alt="Poocho’s sample ask page: a torn sheet of ruled paper on a blue desk, with the handwritten prompt “Ask me anything about starting college”, space for a question and a Send question button."
      >
        The page a follower opens. This is the public sample, so nothing written on it is delivered.
      </Screen>
      <div className="reading-body">
        <h2>One link, one sheet of paper</h2>
        <p>A creator shares a single link. Whoever opens it finds a sheet of ruled paper with the creator’s prompt at the top and room for 300 characters. There’s no account to make. By default the question goes unsigned, and the creator can choose to ask for names or leave that to each person.</p>
        <p>I wanted the page to feel like something you already know how to use. You write on paper, you fold it, you pass it on.</p>
        <h2>Folding the question</h2>
        <p>Press Send and the sheet tips back, folds and shrinks into a small chit. The chit flies off in an arc, and the page says “Sent!”. The fold takes under half a second. It shows that the question has left your hands, which a spinner can’t.</p>
        <p>The homepage has a working miniature with the other half of the journey. Type something kind and the chit lands in a tray marked Inbox. Type something cruel and a red “Filtered” stamp hits the paper before it folds, then the chit drops into the other tray. It runs in your browser and sends nothing.</p>
        <p>With reduced motion on, each step becomes a short fade. The stamp, the trays and the counts still tell you what happened.</p>
      </div>
      <Screen
        slug="poocho"
        image={trays.image}
        alt="The homepage demo after two questions: one folded chit in the Inbox tray, one in the red Filtered tray, and a line explaining that mean questions go to a separate folder."
      >
        The homepage demo after two questions. One reached the inbox and one was filtered.
      </Screen>
      <div className="reading-body">
        <h2>A filter that reads first</h2>
        <p>Anonymous boxes attract cruelty, so every question is checked on the server before it’s delivered. The filter looks for signals such as insults, threats or shouting. Each one has a weight, and together they make a score.</p>
        <Code label="How the filter combines its signals, condensed">{filterCode}</Code>
        <p>Multiplying what’s left means two mild signals can add up to a real one without the score ever passing 1. The creator picks how strict the limit is. Threats, mentions of self-harm, personal details and the creator’s own blocked words are filtered at every setting.</p>
        <p>It reads English, Hindi and the Hindi people type in English letters, along with stretched words and numbers standing in for letters. It’s a set of rules, so it catches a lot and misses some. That’s why filtered questions go to a separate folder, where the creator can still look, and aren’t thrown away.</p>
        <p>The person asking only learns that the question was sent, never that it was filtered. Telling them would teach people how to get past it. If the words suggest someone may be hurting, they see a card with a helpline.</p>
        <h2>What anonymous means here</h2>
        <p>Someone can send a creator five questions an hour. To count them, Poocho scrambles the visitor’s network details into a code that changes every day. It doesn’t save the address itself, and it never shows the code to the creator. Filtered questions are cleared out after 30 days.</p>
        <p>Creators get a promise too: no invented questions to make an inbox look busy. Only one function in the code can add a question, and a test fails if a second one appears.</p>
      </div>
      <Screen
        slug="poocho"
        image={cards.image}
        alt="Five story cards fanned out in green, blue, white, yellow and red, each showing the same anonymous question on paper with its answer below. Buttons on the left choose the style."
      >
        One sample answer in five of the ten styles. The front card is Notebook.
      </Screen>
      <div className="reading-body">
        <h2>From answer to story card</h2>
        <p>When the creator answers, the question and the reply become a 1080 by 1920 picture, ready for a story. Poocho draws the card once and uses that same picture for the preview, so what the creator sees is what gets shared.</p>
        <p>Instagram covers the top and bottom of a story with its own buttons, so the cards keep all their text between them. The link is printed on every card, and the next question starts there.</p>
        <h2>What shipped</h2>
        <p>Poocho is live in Hindi and English, and its source is open under the AGPL-3.0 licence. I designed and built it with Next.js and Postgres, starting in October 2026.</p>
        <div className="flex flex-wrap gap-6">
          <a className="editorial-link" href="https://poocho.vercel.app">Try the folding demo ↗</a>
          <a className="editorial-link" href="https://poocho.vercel.app/@demo">Open the sample page ↗</a>
          <a className="editorial-link" href="https://github.com/richabh-exe/Ask-Me-Anything">Browse the source ↗</a>
        </div>
      </div>
    </CaseStudy>
  );
}
