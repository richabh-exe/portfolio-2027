/**
 * All site copy lives here. Edit this file to change words, links or
 * availability; components only read from it.
 *
 * Lines marked TODO(richabh) are placeholders to confirm.
 */
import type { Accent } from "./accents";

/* ── Types ──────────────────────────────────────────────────── */

export type NavItem =
  | { label: string; href: string; kind: "section" | "page" }
  | { label: string; kind: "soon" };

export type Role = { label: string; accent: Accent };

export type Sticker = {
  text: string;
  accent: Accent;
  /** Optional external link. Linked stickers get "↗". */
  href?: string;
  /** Placement over the name marquee, as CSS lengths. */
  position: { top?: string; bottom?: string; left?: string; right?: string };
  rotate: number;
  /** Hide on small screens to keep the mobile hero calm. */
  desktopOnly?: boolean;
};

/* ── Site ───────────────────────────────────────────────────── */

export const site = {
  legalName: "Rishabh Shukla",
  name: "Richabh",
  url: "https://richabh.com",
  email: "work@richabh.com",
  /** The search result title. Keep it under ~60 characters and keep the legal name in it. */
  title: "Richabh (Rishabh Shukla): motion-first frontend developer",
  /** The search result snippet. Keep it under ~160 characters. */
  description:
    "Rishabh Shukla, motion-first frontend developer in Lucknow, India. I build Kosh UI, animated React components, and Life OS, a personal system with an MCP agent.",
  jobTitle: "Frontend developer",
  location: {
    city: "Lucknow",
    country: "India",
    countryCode: "IN",
    coordinates: "26.85° N, 80.95° E",
    timeZone: "Asia/Kolkata",
    timeZoneLabel: "IST",
    utcOffset: "+05:30",
  },
  // TODO(richabh): confirm the month you're next available from.
  availableFrom: "January 2027",
} as const;

/* ── Navigation ─────────────────────────────────────────────── */

export const nav: NavItem[] = [
  { label: "Work", href: "/#work", kind: "section" },
  { label: "Lab", href: "/#lab", kind: "section" },
  { label: "Services", href: "/#what-i-do", kind: "section" },
  { label: "About", href: "/#about", kind: "section" },
  { label: "Writing", href: "/writing", kind: "page" },
  { label: "Contact", href: "/#contact", kind: "section" },
];

/* ── Hero ───────────────────────────────────────────────────── */

export const hero = {
  /** Display name in the hero signature. */
  name: "Richabh",
  thesis: ["Motion, engineered into", "the interface."],
  rolesLabel: "Hats I wear",
  roles: [
    { label: "Frontend Developer", accent: "lime" },
    { label: "Motion Engineer", accent: "violet" },
    { label: "Applied-AI Builder", accent: "sky" },
    { label: "Component Library Author", accent: "orange" },
    { label: "Freelancer", accent: "pink" },
  ] satisfies Role[],
  intro:
    "I’m Rishabh Shukla, a frontend developer in Lucknow. I build tools that make changing data easier to read and complex systems feel approachable.",
  sticker: {
      text: "Now building Kosh",
      accent: "violet",
      href: "https://koshui.dev",
      position: { bottom: "-0.65rem", right: "var(--sticker-right, 22%)" },
      rotate: 6,
  } satisfies Sticker,
  edition: "Portfolio ’27",
  loadingLabel: "Loading",
};

/* ── Facts ──────────────────────────────────────────────────── */

export const facts = {
  clock: "Local time",
  now: "Right now",
  current: "Building Kosh, and taking on a few web projects on evenings and weekends.",
};

/* ── Sections ───────────────────────────────────────────────── */

export type SectionCopy = { id: string; index: string; kicker: string; title: string; intro?: string };

export const sections = {
  work: {
    id: "work",
    index: "01",
    kicker: "Selected work",
    title: "Inside the projects.",
    intro: "Browse the screens behind each project.",
  },
  lab: {
    id: "lab",
    index: "02",
    kicker: "Lab",
    title: "Small experiments with type and touch.",
    intro: "Each one is a single idea you can poke at. Nothing moves until you touch it.",
  },
  services: {
    id: "what-i-do",
    index: "03",
    kicker: "What I do",
    title: "Design, motion and code, in one pair of hands.",
  },
  about: {
    id: "about",
    index: "04",
    kicker: "About",
    title: "How I got here.",
  },
  contact: {
    id: "contact",
    index: "05",
    kicker: "Contact",
    title: "Got a project in mind?",
  },
} satisfies Record<string, SectionCopy>;

/* ── [01] Selected work ─────────────────────────────────────── */

export type Project = {
  slug: string;
  name: string;
  // TODO(richabh): confirm each project's year.
  year: string;
  accent: Accent;
  tags: string[];
  summary: string;
  /** A real screenshot, framed in the tile. Preferred over the illustration. */
  image?: { src: string; width: number; height: number; alt: string };
  /** The illustrated tile, used when there is no screenshot. */
  tile: "kosh" | "life-os" | "richabh" | "poocho";
  link?: { label: string; href: string };
  /** The case study on this site, when there is one. */
  caseStudy?: string;
};

export const projects: Project[] = [
  {
    slug: "kosh",
    name: "Kosh UI",
    year: "2026",
    accent: "lilac",
    tags: ["Motion", "Dev", "shadcn registry"],
    summary:
      "An open-source React component library for dashboards where the data keeps changing. The motion answers a question: did a value jump, did a row move up, did a new sample arrive? You can install it from shadcn’s registry as @kosh.",
    image: {
      src: "/work/kosh.webp",
      width: 2000,
      height: 1250,
      alt: "The koshui.dev home page: “Animated data components for React.” above a live board of counters, chips and rings.",
    },
    tile: "kosh",
    link: { label: "koshui.dev", href: "https://koshui.dev" },
    caseStudy: "/writing/kosh-ui",
  },
  {
    slug: "life-os",
    name: "Life OS",
    year: "2026",
    accent: "green",
    tags: ["AI", "MCP agent", "Dev"],
    summary:
      "The system I run my days on: journal, goals, contacts and work in one PostgreSQL database. An assistant connects through MCP to capture and organise. It can’t publish, and it can’t mark work done: it proposes, and I confirm. The guardrails live in code, not in a prompt.",
    tile: "life-os",
    caseStudy: "/writing/life-os",
  },
  {
    slug: "poocho",
    name: "Poocho",
    year: "2026",
    accent: "blue",
    tags: ["Next.js", "Postgres", "Hindi + English"],
    summary:
      "An anonymous Q&A site for creators. Followers ask through one link without giving their name, a filter catches cruel questions before the host sees them, and answers become story cards. The look comes from the folded paper chits passed around Indian classrooms.",
    tile: "poocho",
    link: { label: "poocho.vercel.app", href: "https://poocho.vercel.app" },
    caseStudy: "/writing/poocho",
  },
  {
    slug: "richabh-com",
    name: "richabh.com",
    year: "2026",
    accent: "orange",
    tags: ["Motion", "Dev", "Next.js"],
    summary:
      "An earlier edition of this portfolio. Explore the typography, experiments and contact form that shaped the current design.",
    image: {
      src: "/work/richabh.webp",
      width: 2000,
      height: 1250,
      alt: "The richabh.com hero: the name “Richabh.” in huge type with an orange star, tilted stickers, and the line “Motion, engineered into the interface.”",
    },
    tile: "richabh",
  },
];

/* ── [02] Lab ───────────────────────────────────────────────── */

export type LabExperiment = {
  slug: "weight" | "spring" | "ripple";
  name: string;
  accent: Accent;
  description: string;
  howTo: string;
};

export const lab: LabExperiment[] = [
  {
    slug: "weight",
    name: "Weight",
    accent: "lime",
    description: "Letters get heavier the closer you are, using the font’s weight axis.",
    howTo: "Move across it · ← → on keyboard",
  },
  {
    slug: "spring",
    name: "Spring",
    accent: "violet",
    description: "Pull the star and let go. A small spring brings it home.",
    howTo: "Drag it · arrow keys to nudge",
  },
  {
    slug: "ripple",
    name: "Ripple",
    accent: "sky",
    description: "One tap, and the delay grows with distance. Stagger, made visible.",
    howTo: "Tap a dot · Enter to ripple",
  },
];

/* ── [03] What I do ─────────────────────────────────────────── */

export const services = {
  columns: [
    {
      label: "Design",
      body: "I start with a concept I can sketch, then work out type and layout in the browser, where the design has to live anyway.",
    },
    {
      label: "Motion",
      body: "I add movement where it explains a change or points your eye somewhere. Every animation has a settled version for people who turn motion off.",
    },
    {
      label: "Code",
      body: "React, Next.js, TypeScript and Tailwind, written so the next person can read it. I check things on a mid-range phone and from a keyboard before I call them done.",
    },
  ],
  ai: {
    label: "Applied AI",
    body: "I build assistants that do real work inside a system with clear permissions and a human approval step. Life OS is where I test that idea every day.",
  },
  /** "From <a> to <b>, …" with the two highlighted words as chips. */
  audience: {
    from: { text: "small studios", accent: "lime" },
    to: { text: "first-time founders", accent: "violet" },
    rest: "I build for people who care how their product feels.",
  },
} satisfies {
  columns: { label: string; body: string }[];
  ai: { label: string; body: string };
  audience: { from: { text: string; accent: Accent }; to: { text: string; accent: Accent }; rest: string };
};

/* ── [04] About + Now ───────────────────────────────────────── */

export const about = {
  story: [
    "I design and build websites in Lucknow, and I’ve written proposals for U.S. public-sector contracts since 2023. That work taught me to turn dense requirements into something a reader can follow on a deadline, and the habit carried into software: make the important parts easy to find, test what actually works, and cut what doesn’t help.",
    "Kosh came out of wanting dashboard motion that means something. Life OS came out of wanting an assistant I could trust with my own data. Both are tools I use, which keeps me honest about how they feel.",
    "What I care about is fairly simple: motion that respects reduced-motion settings, components that work from a keyboard and a screen reader, and AI that does useful work inside clear limits.",
  ],
  now: {
    // TODO(richabh): update the month whenever you change these rows.
    updated: "December 2026",
    rows: [
      { label: "Building", value: "Kosh, and the next round of this site." },
      { label: "Learning", value: "Networking, APIs, databases and cloud infrastructure, from the ground up." },
      // TODO(richabh): add what you’re reading. The row is hidden while empty.
      { label: "Reading", value: "" },
    ],
  },
};

/* ── Writing ────────────────────────────────────────────────── */

export const writing = {
  title: "Writing",
  intro: "Case studies and short notes on motion, and on interfaces that still work without it.",
  /** Dates for pages on this site live in lib/seo.ts, next to their URLs. */
  koshCaseStudy: {
    title: "Making a dashboard update legible",
    summary:
      "A hands-on case study of Kosh UI, an open-source React library: how Flow Number keeps a changing dashboard value readable, with or without motion.",
  },
  poochoCaseStudy: {
    title: "Passing a question without a name",
    summary:
      "How Poocho, an anonymous Q&A site for creators, takes a question from a folded paper chit, through a filter, to a shareable story card.",
  },
  lifeOsCaseStudy: {
    title: "An assistant that can’t sign off its own work",
    summary:
      "How Life OS, my private system for notes, goals and work, decides what an AI assistant may change, what it may only propose, and where the database refuses.",
  },
  /** Posts published on other sites. */
  elsewhere: [
    {
      title: "How I built a motion-first portfolio that still works with motion off",
      summary: "Why this homepage got a pause button, and three checks I’d run on any animated homepage.",
      site: "DEV.to",
      href: "https://dev.to/richabh/how-i-built-a-motion-first-portfolio-that-still-works-with-motion-off-5c81",
      published: "2026-12-09",
    },
  ],
};

/* ── Skills marquee ─────────────────────────────────────────── */

export const skills = [
  "Motion",
  "GSAP",
  "React",
  "Next.js",
  "Tailwind v4",
  "Three.js",
  "TypeScript",
  "MCP agents",
  "AI automation",
  "shadcn registry",
];

/* ── [05] Contact ───────────────────────────────────────────── */

export const contact = {
  lead: "Tell me what you’re making and when you need it.",
  projectTypes: [
    { value: "website", label: "Website", accent: "lime" },
    { value: "component-work", label: "Component work", accent: "violet" },
    { value: "ai-automation", label: "AI automation", accent: "sky" },
    { value: "other", label: "Other", accent: "orange" },
  ] satisfies { value: string; label: string; accent: Accent }[],
  timelines: ["As soon as possible", "Within a month", "1-3 months", "Just exploring"],
  submitNote: "Goes directly to my project inbox.",
};

/* ── Footer ─────────────────────────────────────────────────── */

/** Shown in the footer, and listed as the author's profiles in the structured data (lib/seo.ts). */
export const socials: { label: string; handle: string; href: string }[] = [
  { label: "X", handle: "@_richabh", href: "https://x.com/_richabh" },
  { label: "GitHub", handle: "richabh-exe", href: "https://github.com/richabh-exe" },
  { label: "LinkedIn", handle: "richabh-exe", href: "https://www.linkedin.com/in/richabh-exe/" },
  { label: "Peerlist", handle: "richabh", href: "https://peerlist.io/richabh" },
  { label: "CodePen", handle: "richabh", href: "https://codepen.io/richabh" },
  { label: "YouTube", handle: "@richabhdev", href: "https://www.youtube.com/@richabhdev" },
  { label: "Instagram", handle: "richabh.dev", href: "https://www.instagram.com/richabh.dev/" },
  { label: "DEV.to", handle: "richabh", href: "https://dev.to/richabh" },
  { label: "Medium", handle: "@richabh", href: "https://medium.com/@richabh" },
  { label: "Hashnode", handle: "@richabh", href: "https://hashnode.com/@richabh" },
  { label: "Stack Overflow", handle: "richabh", href: "https://stackoverflow.com/users/33191559/richabh" },
  { label: "LeetCode", handle: "richabh", href: "https://leetcode.com/u/richabh/" },
  { label: "Instagram", handle: "richabh.exe (personal)", href: "https://www.instagram.com/richabh.exe/" },
];

export const footer = {
  coordinates: "Lucknow · 26.85° N, 80.95° E · IST +05:30",
  copyright: "© 2026 Richabh",
};
