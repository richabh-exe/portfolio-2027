import { Section } from "@/components/section";
import { accentVars } from "@/lib/accents";
import { projects, sections, type Project } from "@/lib/content";
import { cn } from "@/lib/cn";
import { ProjectTile } from "./project-tiles";

export function WorkSection() {
  const [featured, ...rest] = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

  return (
    <Section copy={sections.work}>
      <div className="flex flex-col gap-16 md:gap-20">
        <ProjectCard project={featured} featured />
        <div className="grid gap-16 md:grid-cols-2 md:gap-x-8 lg:grid-cols-3">
          {rest.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </Section>
  );
}

/**
 * The tile is the project's accent; tags and hover pick it up too.
 * A card with a link is one big target (a stretched link on the name),
 * lifts on hover, and shows one focus ring around the whole card.
 */
function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const { name, year, tags, summary, link } = project;

  return (
    <article
      style={accentVars(project.accent)}
      className={cn(
        "group relative grid gap-6 rounded-[2rem] outline-offset-8 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ink",
        featured && "lg:grid-cols-12 lg:gap-x-8",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.75rem] border-[1.5px] border-ink bg-accent",
          featured ? "aspect-[4/3] sm:aspect-[16/10] lg:col-span-8" : "aspect-[4/3]",
        )}
      >
        <ProjectTile project={project} featured={featured} />
      </div>

      <div className={cn("flex flex-col", featured && "lg:col-span-4 lg:justify-end")}>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-[clamp(1.875rem,3.2vw,2.75rem)] leading-none font-semibold tracking-[-0.045em]">
            {link ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="outline-none after:absolute after:inset-0 after:rounded-[2rem]"
              >
                {name}
                <span className="sr-only">, visit {link.label} (opens in a new tab)</span>
              </a>
            ) : (
              name
            )}
          </h3>
          <span className="label text-ink-muted">{year}</span>
        </div>

        <p className="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-pretty text-ink-muted">{summary}</p>

        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tags">
          {tags.map((tag) => (
            <li
              key={tag}
              className="label rounded-full border-[1.5px] border-ink bg-accent px-2.5 py-1.5 text-on-accent"
            >
              {tag}
            </li>
          ))}
        </ul>

        {link && (
          <p aria-hidden="true" className="mt-6 text-lg font-semibold tracking-[-0.02em]">
            <span className="underline decoration-[1.5px] underline-offset-[0.22em] group-hover:decoration-transparent">
              {link.label}
            </span>{" "}
            <span className="inline-block transition-transform duration-200 ease-[var(--ease-snap)] group-hover:translate-x-[0.12em] group-hover:-translate-y-[0.12em]">
              ↗
            </span>
          </p>
        )}
      </div>
    </article>
  );
}
