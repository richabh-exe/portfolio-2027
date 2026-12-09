"use client";

import { useEffect, useId, useRef, useState } from "react";
import { accentVars, type Accent } from "@/lib/accents";
import { cn } from "@/lib/cn";
import { ListboxSelect } from "./listbox-select";

type Field = "name" | "email" | "type" | "message";
type Errors = Partial<Record<Field, string>>;

/**
 * Accessibility: labels above fields, errors below them, validation on
 * submit (never a disabled submit), aria-invalid + aria-describedby,
 * and focus moves to the first field that needs attention.
 */
export function ContactForm({
  email,
  projectTypes,
  timelines,
  submitNote,
}: {
  email: string;
  projectTypes: { value: string; label: string; accent: Accent }[];
  timelines: string[];
  submitNote: string;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();
  const started = useRef(0);
  const pending = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [draft, setDraft] = useState("");
  useEffect(() => { started.current = Date.now(); }, []);


  function validate(data: FormData): Errors {
    const next: Errors = {};
    if (!String(data.get("name") ?? "").trim()) next.name = "Tell me what to call you.";
    const address = String(data.get("email") ?? "").trim();
    if (!address) next.email = "I need an email address to reply to.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) next.email = "That email address looks incomplete.";
    if (!data.get("type")) next.type = "Pick the closest one. Other is fine.";
    if (!String(data.get("message") ?? "").trim()) next.message = "A sentence or two is plenty.";
    return next;
  }

  async function deliver(data: FormData) {
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const type = projectTypes.find((option) => option.value === text("type"))?.label ?? "Project";
    const subject = `${type}: ${text("name")}`;
    const body = [
      text("message"),
      "",
      `Name: ${text("name")}`,
      `Email: ${text("email")}`,
      `Project type: ${type}`,
      `Timeline: ${text("timeline") || "Not sure yet"}`,
    ].join("\n");
    if (pending.current) return;
    pending.current = true;
    setDraft(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    setStatus("sending");
    try {
      // The intake checks the age of the form. Renew a stale session before submitting.
      if (!started.current || Date.now() - started.current > 5 * 3600000) started.current = Date.now();
      const remaining = 3200 - (Date.now() - started.current);
      if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"), email: text("email"), message: body,
          fromLens: "portfolio-2027", company: text("company"), startedAt: started.current,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error("Delivery failed");
      setStatus("sent");
    } catch {
      setStatus("failed");
    } finally {
      pending.current = false;
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = validate(data);
    setErrors(next);
    const first = (["name", "email", "type", "message"] as const).find((key) => next[key]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    deliver(data);
  }

  /** Clear a field's error as soon as it is fixed. */
  function onChange(event: React.FormEvent<HTMLFormElement>) {
    const name = (event.target as unknown as HTMLInputElement).name as Field;
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  const errorId = (key: Field) => (errors[key] ? `${id}-${key}-error` : undefined);
  const input =
    "w-full border-b-[1.5px] border-ink bg-transparent py-2.5 text-lg tracking-[-0.01em] transition-[border-color] duration-150 aria-[invalid=true]:border-red-ink";

  if (status === "sent") return (
    <div role="status" className="sent-message"><h3>Message received.</h3><p>Thanks for reaching out. I’ll reply to the email address you shared.</p>
      <button type="button" className="editorial-link" onClick={() => { started.current = Date.now(); setStatus("idle"); }}>Write another message ↗</button>
    </div>
  );

  return (
    <form method="post" ref={formRef} onSubmit={onSubmit} onChange={onChange} noValidate className="flex flex-col gap-9">
      <input type="text" name="company" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="label text-ink-muted">All fields are required except the timeline.</p>

      <div className="grid gap-9 sm:grid-cols-2 sm:gap-x-6">
        <FieldShell htmlFor={`${id}-name`} label="Name" error={errors.name} errorId={errorId("name")}>
          <input
            id={`${id}-name`}
            name="name"
            maxLength={160}
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errorId("name")}
            className={input}
          />
        </FieldShell>
        <FieldShell htmlFor={`${id}-email`} label="Email" error={errors.email} errorId={errorId("email")}>
          <input
            id={`${id}-email`}
            name="email"
            maxLength={254}
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errorId("email")}
            className={input}
          />
        </FieldShell>
      </div>

      {/* A radiogroup so the error state (aria-invalid) is valid here and the chips can show it. */}
      <fieldset
        role="radiogroup"
        aria-labelledby={`${id}-type-legend`}
        aria-invalid={Boolean(errors.type)}
        aria-describedby={errorId("type")}
        className="group/type"
      >
        <legend id={`${id}-type-legend`} className="label text-ink-muted">
          Project type
        </legend>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {projectTypes.map((option) => (
            <label key={option.value} style={accentVars(option.accent)} className="cursor-pointer">
              <input type="radio" name="type" value={option.value} className="peer sr-only" />
              <span className="sticker min-h-10 bg-paper shadow-none transition-[background-color,border-color,box-shadow,translate,scale] duration-200 ease-[var(--ease-out-quint)] group-aria-[invalid=true]/type:border-red-ink peer-checked:-translate-y-0.5 peer-checked:bg-accent peer-checked:text-on-accent peer-checked:shadow-sticker peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink hover:bg-accent hover:text-on-accent active:scale-[0.96]">
                {option.label}
              </span>
            </label>
          ))}
        </div>
        {errors.type && (
          <p id={`${id}-type-error`} className="label mt-3 text-pretty text-red-ink">
            {errors.type}
          </p>
        )}
      </fieldset>

      <FieldShell
        htmlFor={`${id}-timeline`}
        labelId={`${id}-timeline-label`}
        label="Timeline (optional)"
        // The trigger isn't a labelable element, so the label focuses it by hand.
        onLabelClick={() => document.getElementById(`${id}-timeline`)?.focus()}
      >
        <ListboxSelect
          id={`${id}-timeline`}
          name="timeline"
          labelId={`${id}-timeline-label`}
          options={[{ value: "", label: "Not sure yet" }, ...timelines.map((timeline) => ({ value: timeline, label: timeline }))]}
          className={input}
        />
      </FieldShell>

      <FieldShell htmlFor={`${id}-message`} label="Message" error={errors.message} errorId={errorId("message")}>
        {/* Grows with what's typed where the browser can (no resize grip there);
            elsewhere it keeps four rows and a vertical resize. */}
        <textarea
          id={`${id}-message`}
          name="message"
          maxLength={4400}
          rows={4}
          required
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errorId("message")}
          className={cn(
            input,
            "field-sizing-content min-h-[calc(4lh+1.25rem+1.5px)] max-h-[calc(14lh+1.25rem+1.5px)] resize-y supports-[field-sizing:content]:resize-none",
          )}
        />
      </FieldShell>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="label inline-flex h-12 items-center gap-3 rounded-full border-[1.5px] border-ink bg-ink px-6 text-paper transition-[translate,box-shadow,scale] duration-200 ease-[var(--ease-out-quint)] hover:-translate-y-0.5 hover:shadow-[3px_4px_0_0_var(--color-lime)] active:scale-[0.96]"
        >
          {status === "sending" ? "Sending…" : "Send inquiry"} <span aria-hidden="true">↗</span>
        </button>
        <p className="label text-ink-muted" role="status">{status === "sending" ? "Sending your message…" : submitNote}</p>
        {status === "failed" && <p role="alert">Delivery could not be confirmed. <a href={draft} className="editorial-link">Open your email draft ↗</a></p>}
      </div>
    </form>
  );
}

function FieldShell({
  htmlFor,
  labelId,
  label,
  error,
  errorId,
  onLabelClick,
  children,
}: {
  htmlFor: string;
  labelId?: string;
  label: string;
  error?: string;
  errorId?: string;
  onLabelClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label id={labelId} htmlFor={htmlFor} onClick={onLabelClick} className="label text-ink-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} className="label text-pretty text-red-ink">
          {error}
        </p>
      )}
    </div>
  );
}
