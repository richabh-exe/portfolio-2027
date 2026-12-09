import { Section } from "@/components/section";
import { about, sections } from "@/lib/content";

export function AboutSection() {
  return (
    <Section copy={sections.about}>
      <div className="grid gap-y-12 md:grid-cols-12 md:gap-x-8">
        <div className="flex flex-col gap-6 md:col-span-9 md:col-start-4 lg:col-span-5 lg:col-start-4">
          {about.story.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="text-lede text-pretty">
              {paragraph}
            </p>
          ))}
          <a className="editorial-link w-fit" href="/resume">Read my résumé ↗</a>
        </div>

        <aside
          aria-labelledby="now-title"
          className="relative self-start rounded-[1.75rem] border-[1.5px] border-ink p-6 md:col-span-9 md:col-start-4 lg:col-span-4 lg:col-start-9 md:p-7"
        >
          <div className="flex items-center justify-between gap-4">
            <h3 id="now-title" className="sticker -rotate-3 bg-lime text-ink">
              Now
            </h3>
            <p className="label text-ink-muted">Updated {about.now.updated}</p>
          </div>
          <dl className="mt-6">
            {about.now.rows.filter((row) => row.value).map((row) => (
              <div key={row.label} className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-t border-line py-4 last:pb-0">
                <dt className="label pt-1 text-ink-muted">{row.label}</dt>
                <dd className="leading-snug text-pretty">{row.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </Section>
  );
}
