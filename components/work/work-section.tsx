import Link from "next/link";
import { Container } from "@/components/container";
import { projects, sections } from "@/lib/content";
import { galleries } from "@/lib/project-galleries";
import { ProjectGallery } from "./project-gallery";

export function WorkSection() {
  const { id, kicker, intro } = sections.work;
  return (
    <section className="work-browser defer-render" id={id} aria-labelledby="work-title">
      <Container>
        <div className="work-heading">
          <h2 id="work-title" className="text-section">
            {kicker}
            <span>.</span>
          </h2>
          <p>{intro}</p>
        </div>
        <fieldset className="project-picker">
          <legend className="sr-only">Choose a project</legend>
          {projects.map((project, index) => (
            <div key={project.slug} className={`project-file mat-${project.slug}`}>
              <input
                className="sr-only"
                type="radio"
                name="project"
                id={`choose-${project.slug}`}
                defaultChecked={index === 0}
                aria-controls={`show-${project.slug}`}
              />
              <label htmlFor={`choose-${project.slug}`}>
                <span aria-hidden="true" />
                {project.name}
              </label>
              <article id={`show-${project.slug}`} aria-label={project.name}>
                <div className="project-details">
                  <div className="label text-ink-muted">{project.tags.join(" · ")}</div>
                  <h3>{project.name}</h3>
                  <p className="project-summary">{project.summary}</p>
                  <div className="project-links">
                    {project.caseStudy && (
                      <Link className="action-pill" href={project.caseStudy}>
                        Read case study<span className="sr-only">: {project.name}</span> ↗
                      </Link>
                    )}
                    {project.link && (
                      <a className="editorial-link" href={project.link.href}>
                        {project.link.label} ↗
                      </a>
                    )}
                  </div>
                </div>
                <ProjectGallery
                  name={project.name}
                  slug={project.slug}
                  slides={galleries[project.slug]}
                  expandable
                />
              </article>
            </div>
          ))}
        </fieldset>
      </Container>
    </section>
  );
}
