import { projects, site, type Project } from "@/lib/content";

export type Settings = {
  night: boolean;
  petals: number;
  step: number;
};

export const defaults: Settings = { night: true, petals: 6, step: 0 };
export const shifts = [
  "I’ve written proposals for U.S. public contracts since 2023. My job is to turn a stack of requirements into a clear answer.",
  "I’m Rishabh Shukla. At night I build tools I need. I built Kosh UI to help people spot what changed on a busy dashboard.",
];
export const steps = [
  "A tilt of the case and a crooked antenna give this computer a personality. You can see it even before the screen lights up.",
  "The screen, circuit board and casing are separate 3D parts. That lets me pull them apart as you scroll and slide them back together.",
  "A shader gives the pixels their glow. A blink and a gentle drift make the computer feel awake even when you stop scrolling.",
];

const find = (slug: string) => projects.find((p) => p.slug === slug)!;
const kosh = find("kosh"),
  life = find("life-os"),
  poocho = find("poocho");

/** Projects you can fall into. Each one is a file in ./worlds. */
export type WorldId = "kosh" | "life" | "poocho";
/** The last chapter opens outwards instead: see ./worlds/wall. */
export type RoomId = WorldId | "wall";

type Chapter = {
  id: "intro" | "about" | "kosh" | "life" | "poocho" | "lab" | "process" | "contact";
  title: string;
  tag?: string;
  text?: string;
  project?: Project;
  href?: string;
  action?: string;
  world?: WorldId;
  wall?: boolean;
  /** The disk's colour. */
  ink?: string;
  x: number;
  // Phosphor pattern identifier, independent of the scroll order.
  signal: number;
};

export const stops: Chapter[] = [
  { id: "intro", title: "After Hours", x: 50, signal: 0 },
  { id: "about", title: "Two shifts", tag: "About · Lucknow, India", x: 28, signal: 5 },
  {
    id: "kosh",
    title: kosh.name,
    project: kosh,
    world: "kosh",
    ink: "#c3dc12",
    x: 70,
    signal: 1,
    tag: "React component library",
    text: "When a value jumps or a row moves, where should your eye go? I built Kosh to make those changes easy to follow.",
    href: kosh.link?.href,
    action: "Explore Kosh UI",
  },
  {
    id: "life",
    title: life.name,
    project: life,
    world: "life",
    ink: "#0b8a58",
    x: 28,
    signal: 2,
    tag: "Personal software",
    text: "My journal, goals and contacts live in one database. I can ask an AI assistant to sort my notes, but only I can mark work done.",
  },
  {
    id: "poocho",
    title: poocho.name,
    project: poocho,
    world: "poocho",
    ink: "#2f45e0",
    x: 71,
    signal: 3,
    tag: "Anonymous Q&A",
    text: "Inspired by folded notes passed around Indian classrooms. Ask a creator a question in Hindi or English and get the answer as a shareable story.",
    href: poocho.link?.href,
    action: "Try Poocho",
  },
  {
    id: "lab",
    title: "Signal Lab",
    tag: "Interactive shader",
    x: 28,
    signal: 6,
    text: "One circle, bent into a flower by a sine wave. Slide to change the number of petals and watch the curves weave together.",
  },
  { id: "process", title: "Process", tag: "Making After Hours", x: 70, signal: 7 },
  {
    id: "contact",
    title: "Say hello",
    wall: true,
    x: 28,
    signal: 4,
    tag: "Get in touch",
    text: "Have a project in mind? Tell me what you’re building, who it’s for and what you’d like it to feel like.",
    href: "mailto:" + site.email,
    action: site.email,
  },
];

export const end = stops.length - 1;
