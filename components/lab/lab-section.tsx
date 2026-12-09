import { Section } from "@/components/section";
import { accentVars } from "@/lib/accents";
import { lab, sections, type LabExperiment } from "@/lib/content";
import { RippleExperiment } from "./ripple-experiment";
import { SpringExperiment } from "./spring-experiment";
import { WeightExperiment } from "./weight-experiment";

const stages: Record<LabExperiment["slug"], React.ComponentType> = {
  weight: WeightExperiment,
  spring: SpringExperiment,
  ripple: RippleExperiment,
};

export function LabSection() {
  return (
    <Section copy={sections.lab}>
      {/* 2fr 1fr 1fr on wide screens: Weight gets the room a word needs.
          Tablet: Weight full width, the other two side by side. Phone: one column. */}
      <ul className="grid gap-12 md:grid-cols-2 md:gap-x-6 lg:grid-cols-[2fr_1fr_1fr] lg:gap-x-8">
        {lab.map((experiment, index) => {
          const Stage = stages[experiment.slug];
          return (
            <li
              key={experiment.slug}
              style={accentVars(experiment.accent)}
              className={index === 0 ? "flex flex-col md:col-span-2 lg:col-span-1" : "flex flex-col"}
            >
              <div className="h-64 rounded-[1.75rem] border-[1.5px] border-ink bg-accent text-ink md:h-72 lg:h-80">
                <Stage />
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h3 className="text-[1.75rem] leading-none font-semibold tracking-[-0.04em]">{experiment.name}</h3>
                <span className="label text-ink-muted">L{String(index + 1).padStart(2, "0")}</span>
              </div>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-pretty text-ink-muted">{experiment.description}</p>
              <p className="label mt-4 text-ink">{experiment.howTo}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
