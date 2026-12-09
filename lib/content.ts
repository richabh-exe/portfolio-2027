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

export type Fact =
  | { label: string; kind: "text"; value: string }
  | { label: string; kind: "clock" };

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
  title: "Richabh: motion-first frontend developer",
  description:
    "Motion-first frontend developer and applied-AI builder in Lucknow, India. I build Kosh, an animated React component library, and Life OS, a personal system with an MCP agent.",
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
  { label: "About", href: "/#about", kind: "section" },
  // TODO(richabh): no Writing page or section exists yet, so it shows as "Soon".
  { label: "Writing", kind: "soon" },
  { label: "Contact", href: "/#contact", kind: "section" },
];

/* ── Hero ───────────────────────────────────────────────────── */

export const hero = {
  /** "Richabh." runs as the marquee; the period takes the accent. */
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
    "I’m Rishabh, Richabh on the internet. I design and build interfaces where movement tells you what just changed, and the page still makes sense with the effects turned off. Right now that means Kosh, an animated React component library you can install from shadcn’s registry as @kosh, and Life OS, the system I run my days on, where an MCP agent can capture and organise but can’t publish, delete or mark work done.",
  links: {
    hello: { label: "Say hello", href: "mailto:work@richabh.com" },
    about: { label: "More about me", href: "#about" },
  },
  stickers: [
    {
      text: "Motion-first",
      accent: "lime",
      position: { bottom: "-0.9rem", left: "6%" },
      rotate: -7,
    },
    {
      text: "Now building Kosh",
      accent: "violet",
      href: "https://koshui.dev",
      position: { top: "0.4rem", right: "8%" },
      rotate: 6,
    },
    {
      text: "Reduced-motion friendly",
      accent: "sky",
      position: { bottom: "-1.1rem", right: "28%" },
      rotate: 3,
      desktopOnly: true,
    },
  ] satisfies Sticker[],
  edition: "Portfolio ’26",
  loadingLabel: "Loading",
};

/* ── Facts ──────────────────────────────────────────────────── */

export const facts: Fact[] = [
  { label: "Based", kind: "text", value: "Lucknow, India" },
  { label: "Local time", kind: "clock" },
  {
    label: "Right now",
    kind: "text",
    value: "Building Kosh, and taking on a few web projects on evenings and weekends.",
  },
];

/* ── Sections ───────────────────────────────────────────────── */

export type SectionCopy = { id: string; index: string; kicker: string; title: string; intro?: string };

export const sections = {
  work: {
    id: "work",
    index: "01",
    kicker: "Selected work",
    title: "Things I’ve built and still use.",
    intro: "A component library, the system I run my days on, and the site you’re reading.",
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
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "kosh",
    name: "Kosh",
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
    featured: true,
  },
  {
    slug: "life-os",
    name: "Life OS",
    year: "2026",
    accent: "green",
    tags: ["AI", "MCP agent", "Dev"],
    summary:
      "The system I run my days on: journal, goals, contacts and work in one PostgreSQL database. An assistant connects through MCP to capture and organise, but database permissions stop it from publishing, deleting or marking work done. The guardrails live in code, not in a prompt.",
    tile: "life-os",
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
  },
  {
    slug: "richabh-com",
    name: "richabh.com",
    year: "2026",
    accent: "orange",
    tags: ["Motion", "Dev", "Next.js"],
    summary:
      "This site. Paper, ink and a star that lands between the letters of my name. Every animation has a settled version for reduced motion, and a pause switch for everyone else.",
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
  // TODO(richabh): no form backend yet. Submitting opens the visitor's email
  // app with the message filled in. Swap in a server action when you pick one.
  submitNote: "Sending opens your email app with everything filled in.",
};

/* ── Footer ─────────────────────────────────────────────────── */

export const socials: { label: string; handle: string; href: string | null }[] = [
  { label: "X", handle: "@_richabh", href: "https://x.com/_richabh" },
  { label: "GitHub", handle: "richabh-exe", href: "https://github.com/richabh-exe" },
  { label: "LinkedIn", handle: "richabh-exe", href: "https://www.linkedin.com/in/richabh-exe/" },
  { label: "Peerlist", handle: "richabh", href: "https://peerlist.io/richabh" },
  { label: "CodePen", handle: "richabh", href: "https://codepen.io/richabh" },
  // TODO(richabh): add your YouTube handle; hidden until then.
  { label: "YouTube", handle: "", href: null },
];

export const footer = {
  coordinates: "Lucknow · 26.85° N, 80.95° E · IST +05:30",
  copyright: "© 2026 Richabh",
};
