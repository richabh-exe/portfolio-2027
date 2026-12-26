import { Section } from "@/components/section";
import { accentVars, type Accent } from "@/lib/accents";
import { sections, services } from "@/lib/content";

export function ServicesSection() {
  const { columns, ai, audience } = services;

  return (
    <Section copy={sections.services}>
      <div className="grid gap-x-8 gap-y-10 md:grid-cols-12">
        {columns.map((column, index) => (
          <div key={column.label} className="border-t border-line pt-5 md:col-span-4">
            <h3 className="flex items-baseline justify-between text-[1.75rem] leading-none font-semibold tracking-[-0.03em]">
              {column.label}
              <span className="label text-ink-muted">({String.fromCharCode(97 + index)})</span>
            </h3>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-pretty text-ink-muted">{column.body}</p>
          </div>
        ))}

        <div className="grid gap-4 rounded-[1.75rem] border-[1.5px] border-ink bg-ink p-6 text-paper md:col-span-12 md:grid-cols-12 md:gap-x-8 md:p-8">
          <h3 className="flex items-start md:col-span-4">
            <span className="sticker -rotate-2 bg-lime text-ink shadow-[3px_3px_0_0_var(--color-paper)]">
              + {ai.label}
            </span>
          </h3>
          <p className="text-lede text-pretty md:col-span-8">{ai.body}</p>
        </div>
      </div>

      <p className="mt-16 max-w-[60rem] font-display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-balance md:mt-24">
        From <Highlight {...audience.from} /> to <Highlight {...audience.to} />, {audience.rest}
      </p>
    </Section>
  );
}

function Highlight({ text, accent }: { text: string; accent: Accent }) {
  return (
    <mark
      style={accentVars(accent)}
      className="rounded-full border-[1.5px] border-ink bg-accent px-[0.28em] whitespace-nowrap text-on-accent"
    >
      {text}
    </mark>
  );
}
