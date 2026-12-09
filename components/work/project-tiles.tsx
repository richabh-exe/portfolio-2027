/**
 * What fills each project tile. A real screenshot wins; the drawn tiles
 * are for projects with nothing public to show. Both follow the same
 * framing: one object, inset from the top-left, bleeding off the
 * right and bottom edges, flat and frontal.
 */
import Image from "next/image";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/cn";

const STAR =
  "M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z";

/** Lift on hover only when the whole card is a link. */
const lift =
  "transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-1.5 group-has-[a:focus-visible]:-translate-y-1.5";

export function ProjectTile({ project, featured }: { project: Project; featured: boolean }) {
  const linked = Boolean(project.link);

  if (project.image) {
    return (
      <div
        className={cn(
          "absolute top-[9%] left-[7%] overflow-hidden rounded-tl-[1rem] border-t-[1.5px] border-l-[1.5px] border-ink bg-paper shadow-[-3px_-3px_0_0_rgb(17_17_17/0.08)]",
          featured ? "w-[118%]" : "w-[128%]",
          linked && lift,
        )}
      >
        <Image
          src={project.image.src}
          width={project.image.width}
          height={project.image.height}
          alt={project.image.alt}
          sizes={featured ? "(min-width: 1024px) 70vw, 100vw" : "(min-width: 768px) 60vw, 100vw"}
          className="block h-auto w-full"
        />
      </div>
    );
  }

  if (project.tile === "life-os") return <LifeOsTile />;
  if (project.tile === "poocho") return <PoochoTile />;
  return <RichabhTile />;
}

/** A question on a torn strip of ruled notebook paper: blue rules, the red margin. */
function PoochoTile() {
  return (
    <div aria-hidden="true" className="absolute inset-0 @container">
      <div
        className={cn(
          "absolute top-[14%] -right-[10%] -bottom-[14%] left-[9%] -rotate-2 rounded-tl-[0.75rem] border-t-[1.5px] border-l-[1.5px] border-ink bg-white",
          "bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(9cqw-1px),rgb(0_101_176/0.28)_calc(9cqw-1px),rgb(0_101_176/0.28)_9cqw)] bg-[length:100%_9cqw] bg-[position:0_6cqw]",
          lift,
        )}
      >
        <span className="absolute inset-y-0 left-[14cqw] w-[1.5px] bg-red/60" />
        <div className="absolute top-[6cqw] right-[8cqw] left-[18cqw] text-[6cqw] leading-[9cqw] font-semibold tracking-[-0.03em] text-blue-ink">
          <p>What’s one thing you wish you’d learned sooner?</p>
          <p className="mt-[9cqw] w-fit bg-lime px-[1cqw] font-mono text-[3.2cqw] tracking-[0.08em] text-ink uppercase">
            Real question · passed the filter
          </p>
        </div>
      </div>
    </div>
  );
}

/** The MCP agent's log, guardrails included. Tool names are the real ones. */
function LifeOsTile() {
  const rows = [
    { tool: "capture_thought", result: "saved", mark: "✓", tone: "text-lime" },
    { tool: "triage_capture", result: "filed as task", mark: "✓", tone: "text-lime" },
    { tool: "propose_task_done", result: "needs owner", mark: "◌", tone: "text-sky" },
    { tool: "publish", result: "refused", mark: "✕", tone: "text-orange" },
  ];

  return (
    <div aria-hidden="true" className="absolute inset-0 @container">
      <div className="absolute top-[11%] right-[9%] -bottom-[18%] left-[9%] overflow-hidden rounded-[1rem] border-[1.5px] border-ink bg-ink font-mono text-paper">
        <div className="flex h-[38px] items-center gap-2 border-b border-white/15 px-4 text-[11px] tracking-[0.08em] uppercase">
          <span className="size-2 rounded-full bg-lime" />
          <span className="opacity-75">Life OS agent</span>
        </div>
        <ul className="flex flex-col gap-[clamp(0.6rem,2.2cqw,1rem)] p-[clamp(1rem,3.6cqw,1.5rem)] text-[clamp(11px,2.5cqw,15px)] leading-snug">
          {rows.map((row) => (
            <li key={row.tool} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 @sm:grid-cols-[1fr_1.2em_8.5em]">
              <span className="truncate">{row.tool}</span>
              <span className={row.tone}>{row.mark}</span>
              <span className="hidden opacity-75 @sm:block">{row.result}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** This site, in miniature. Used only if the screenshot is removed. */
function RichabhTile() {
  return (
    <div aria-hidden="true" className="absolute inset-0 @container">
      <div className="absolute top-[11%] -right-[14%] -bottom-[16%] left-[8%] overflow-hidden rounded-tl-[1rem] border-t-[1.5px] border-l-[1.5px] border-ink bg-paper px-[6cqw] pt-[5cqw]">
        <div className="flex items-center justify-between font-mono text-[clamp(10px,2cqw,13px)] tracking-[0.08em] text-ink-muted uppercase">
          <span>Portfolio ’26</span>
        </div>
        <div className="mt-[5cqw] flex items-center gap-[2cqw] text-[19cqw] leading-[0.8] font-bold tracking-[-0.055em] whitespace-nowrap">
          <span>
            Richabh<span className="text-red">.</span>
          </span>
          <svg
            viewBox="0 0 24 24"
            className="size-[0.42em] shrink-0 text-orange transition-transform duration-300 ease-[var(--ease-spring)] group-hover:rotate-90"
          >
            <path fill="currentColor" d={STAR} />
          </svg>
        </div>
        <p className="mt-[5cqw] text-[5.5cqw] leading-none font-semibold tracking-[-0.04em]">
          Motion, engineered into <span className="text-red-ink">the interface.</span>
        </p>
      </div>
    </div>
  );
}
