import { CaseStudy, Code, Screen } from "@/components/writing/article";
import { writing } from "@/lib/content";
import { galleries } from "@/lib/project-galleries";
import { caseStudySeo, pages } from "@/lib/seo";

const [, inbox, approvals] = galleries["life-os"];

const { metadata, jsonLd } = caseStudySeo("lifeOsCaseStudy", {
  name: "Life OS",
  image: {
    url: approvals.image.src,
    width: approvals.image.width,
    height: approvals.image.height,
    alt: "Life OS in preview mode: the Approvals page, with sample work waiting for the owner to confirm.",
  },
  about: { "@type": "CreativeWork", name: "Life OS", creator: { "@id": "https://richabh.com/#person" } },
});
export { metadata };

/* Life OS is private. This is the idea in plain words, not its code. */
const ruleCode = `before a task is saved:
  if it is becoming "done"
  and the writer is not the owner:
    refuse the change`;

const boundary = [
  ["File a note, sort it or tag it", "On its own"],
  ["Edit or delete most records", "On its own. It’s logged, and I can undo it"],
  ["Book a meeting", "Proposes it. I confirm"],
  ["Mark a task done", "Proposes it. I confirm"],
  ["Approve its own proposal", "Refused"],
  ["Choose who can see a record", "Not offered"],
  ["Publish anything", "Not offered, and it has no key"],
];

export default function LifeOsCaseStudy() {
  const { published, updated } = pages.lifeOsCaseStudy;
  return (
    <CaseStudy
      name="Life OS"
      headline={writing.lifeOsCaseStudy.title}
      published={published}
      updated={updated}
      jsonLd={jsonLd}
      lead="Life OS is the private system I run my days on, with my journal, goals, contacts and work in one database. An AI assistant helps me keep it in order. It can file, sort and suggest, but it can’t decide that something is finished."
    >
      <Screen
        slug="life-os"
        image={approvals.image}
        preload
        alt="The Approvals page in preview mode. Two sample tasks wait for the owner, each with the project, the reason given and how long ago it was proposed. Below them, one earlier task is marked Sent back and one Confirmed."
      >
        Where proposed work waits for me. Every screen here is preview mode with sample data.
      </Screen>
      <div className="reading-body">
        <h2>A rule, not a request</h2>
        <p>The easy way to limit an assistant is to tell it what not to do. But an instruction is only a request. A long conversation can bury it, and a pasted document can argue with it.</p>
        <p>So I put the limits where the assistant can’t talk its way past them. The database checks who is writing before it saves a change, and some tools simply aren’t there.</p>
        <h2>Who can do what</h2>
        <table>
          <thead>
            <tr><th scope="col">Action</th><th scope="col">The assistant</th></tr>
          </thead>
          <tbody>
            {boundary.map(([action, limit]) => (
              <tr key={action}><th scope="row">{action}</th><td>{limit}</td></tr>
            ))}
          </tbody>
        </table>
        <p>You might expect deleting to be on my side of the line. I allow it because a deleted record isn’t gone: it’s hidden, the history says who did it, and I can bring it back. I drew the line at things that are hard to take back, like telling the world something or telling myself that work is done.</p>
        <h2>One task, start to finish</h2>
        <p>Here’s a made-up example. I add a task: put together a reading list for a study group.</p>
        <ol>
          <li>The assistant drafts the list and moves the task to “awaiting confirmation”. That’s as far as it can go.</li>
          <li>If it tries to mark the task done, the database refuses the change and says why.</li>
          <li>It files a proposal with a reason: “Twelve books, grouped by week. Every link opens.”</li>
          <li>I read the reason on the Approvals page. I can confirm it, which marks the task done, or send it back with a note.</li>
          <li>The history keeps every step in order: I added it, the assistant proposed it, I confirmed it.</li>
        </ol>
        <p>In plain words, the rule is short.</p>
        <Code label="The rule for finishing a task, in plain words">{ruleCode}</Code>
        <p>The writer comes from the signed-in connection, not from anything the assistant says about itself. If the database can’t tell who is writing, it never assumes it’s me.</p>
        <h2>Closing the side doors</h2>
        <p>A rule like this is only as good as the ways around it. One would be to delete a task, mark it done while it’s hidden, then restore it. So the check covers deleted tasks as well, and a test tries exactly that.</p>
        <p>Proposals have limits of their own. The assistant can’t reword one after filing it. A proposal expires after 14 days. If the task has changed since it was filed, my decision is refused, so I can’t approve something I haven’t read.</p>
        <h2>Publishing lives somewhere else</h2>
        <p>Anything public sits in a separate database. The assistant has no key to it and no publish tool to call. When something should go out, I do it myself in the app.</p>
      </div>
      <Screen
        slug="life-os"
        image={inbox.image}
        alt="The Inbox in preview mode: six short sample notes with the time each was captured, buttons to turn each one into a journal entry, task, skill or wish, and a Delete link."
      >
        Sorting is safe to share. The assistant or I can turn a captured note into a real record.
      </Screen>
      <div className="reading-body">
        <h2>What this doesn’t solve</h2>
        <p>The assistant can still misread a note or write a weak summary. The history and undo are there for that. And an approval is only as good as my reading of it, which is why every proposal has to give a reason.</p>
        <h2>Where it stands</h2>
        <p>I designed and built Life OS on PostgreSQL, with the assistant connected through MCP, a standard way for AI tools to talk to other software. I use it every day. It holds my real life, so there’s no public link to try.</p>
      </div>
    </CaseStudy>
  );
}
