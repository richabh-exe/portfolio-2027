import { AvailableLine } from "@/components/available-line";
import { CopyEmailButton } from "@/components/copy-email-button";
import { Section } from "@/components/section";
import { contact, sections, site } from "@/lib/content";
import { ContactForm } from "./contact-form";

export function ContactSection() {
  return (
    <Section copy={sections.contact}>
      {/* Side by side only from lg: at tablet widths the 5/7 split broke
          "Say hello" onto two lines and squeezed the form. In between, both
          blocks sit under the heading, like the About section. */}
      <div className="grid gap-y-14 md:grid-cols-12 md:gap-x-8">
        <div className="flex flex-col items-start gap-6 md:col-span-9 md:col-start-4 lg:col-span-5 lg:col-start-1">
          <a
            href={`mailto:${site.email}`}
            className="group inline-flex items-baseline gap-[0.12em] rounded-lg font-display text-[clamp(3.25rem,8.5vw,7.5rem)] leading-[0.9] font-semibold tracking-[-0.03em] whitespace-nowrap"
          >
            <span className="underline decoration-[0.06em] underline-offset-[0.12em] transition-[text-decoration-color] duration-200 group-hover:decoration-transparent">
              Say hello
            </span>
            <span
              aria-hidden="true"
              className="inline-block text-red transition-transform duration-300 ease-[var(--ease-spring)] group-hover:translate-x-[0.08em] group-hover:-translate-y-[0.08em]"
            >
              ↗
            </span>
          </a>
          <p className="max-w-[26rem] text-lede text-pretty text-ink-muted">{contact.lead}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="font-mono text-[0.9375rem]">{site.email}</span>
            <CopyEmailButton email={site.email} />
          </div>
          <AvailableLine availableFrom={site.availableFrom} />
        </div>

        <div className="md:col-span-9 md:col-start-4 lg:col-span-6 lg:col-start-7">
          <ContactForm
            email={site.email}
            projectTypes={contact.projectTypes}
            timelines={contact.timelines}
            submitNote={contact.submitNote}
          />
        </div>
      </div>
    </Section>
  );
}
