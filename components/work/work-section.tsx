import Link from "next/link";
import { Section } from "@/components/section";
import { projects, sections, type Project } from "@/lib/content";
import { galleries } from "@/lib/project-galleries";
import { ProjectGallery } from "./project-gallery";

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={project.featured ? "project-card featured-project" : "project-card"}>
      <ProjectGallery name={project.name} slug={project.slug} slides={galleries[project.slug]} featured={project.featured} />
      <div className="project-details">
        <div>
          <p className="label mb-3 text-ink-muted">{project.tags.join(" · ")}</p>
          <h3>{project.name}</h3>
        </div>
        <div>
          <p className="project-summary">{project.summary}</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {project.featured && <Link className="editorial-link" href="/writing/kosh-ui">Read case study ↗</Link>}
            {project.link && <a className="editorial-link" href={project.link.href}>{project.link.label} ↗</a>}
          </div>
        </div>
      </div>
    </article>
  );
}

export function WorkSection() {
  const [first, ...rest] = projects;
  return (
    <Section copy={sections.work}>
      <ProjectCard project={first} />
      <div className="secondary-projects">{rest.map((project) => <ProjectCard project={project} key={project.slug} />)}</div>
    </Section>
  );
}
