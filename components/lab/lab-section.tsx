import Image from "next/image";
import { CreativeLink } from "@/components/hero/creative-link";
import { Section } from "@/components/section";
import { accentVars } from "@/lib/accents";
import { lab, sections } from "@/lib/content";
import { ExperimentStage } from "./experiment-stage";

export function LabSection() {
  return (
    <Section copy={sections.lab}>
      {/* 2fr 1fr 1fr on wide screens: Weight gets the room a word needs.
          Tablet: Weight full width, the other two side by side. Phone: one column. */}
      <ul className="grid gap-12 md:grid-cols-2 md:gap-x-6 lg:grid-cols-[2fr_1fr_1fr] lg:gap-x-8">
        {lab.map((experiment, index) => {
          return (
            <li
              key={experiment.slug}
              style={accentVars(experiment.accent)}
              className={index === 0 ? "flex flex-col md:col-span-2 lg:col-span-1" : "flex flex-col"}
            >
              <ExperimentStage slug={experiment.slug} />
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h3 className="text-[1.75rem] leading-none font-semibold tracking-[-0.03em]">
                  {experiment.name}
                </h3>
                <span className="label text-ink-muted">L{String(index + 1).padStart(2, "0")}</span>
              </div>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-pretty text-ink-muted">
                {experiment.description}
              </p>
              <p className="label mt-4 text-ink">{experiment.howTo}</p>
              {experiment.slug === "spring" && (
                <details className="spring-notes">
                  <summary>How the spring works</summary>
                  <p>
                    Stiffness pulls the star home. Damping takes energy out of each bounce. Release velocity
                    carries the direction and speed of your last movement into the return.
                  </p>
                  <a
                    className="editorial-link"
                    href="https://github.com/richabh-exe/portfolio-2027/blob/main/components/lab/spring-experiment.tsx"
                  >
                    Read the source ↗
                  </a>
                </details>
              )}
            </li>
          );
        })}
      </ul>
      <CreativeLink className="lab-after-hours">
        <span className="label">Three.js · WebGL · Shaders</span>
        <h3>After Hours</h3>
        <p>Step inside my portfolio in 3D. Tune the signal, explore the work and take the monitor apart.</p>
        <span className="action-pill">
          Enter After Hours <span aria-hidden="true">↗</span>
        </span>
        <Image
          src="/creative/after-hours.webp"
          width={1152}
          height={1152}
          sizes="(min-width: 850px) 55vw, 100vw"
          alt=""
        />
      </CreativeLink>
    </Section>
  );
}
