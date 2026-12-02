"use client";

import { useActionState } from "react";
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { submitInquiry, type ActionState } from "@/actions/inquiries";
import { SectionHeading } from "./ArchitectureBento";

const TOPICS = [
  "Open Source",
  "Research Collaboration",
  "Institutional Inquiry",
  "Other",
];

const initial: ActionState = { ok: true, message: "" };

export default function InquirySection() {
  const [state, formAction, pending] = useActionState(submitInquiry, initial);

  return (
    <section
      id="contact"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6"
    >
      <SectionHeading
        eyebrow="Collaboration"
        title="Start a conversation."
        subtitle="For open-source, research, or institutional inquiries. Messages are delivered to our team and stored securely."
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form action={formAction} className="panel p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" name="name" placeholder="Ada Lovelace" />
            <Field
              label="Email"
              name="email"
              type="email"
              placeholder="you@domain.com"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="topic"
              className="mono mb-1.5 block text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Topic
            </label>
            <select
              id="topic"
              name="topic"
              defaultValue=""
              className="w-full rounded-md border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-emerald-accent/60"
            >
              <option value="" disabled>
                Select a topic
              </option>
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label
              htmlFor="message"
              className="mono mb-1.5 block text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              placeholder="Tell us about your inquiry (minimum 20 characters)."
              className="w-full resize-y rounded-md border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-emerald-accent/60"
            />
          </div>

          {/* Honeypot — hidden from users, catches bots */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send inquiry
            </button>
            <p className="text-[11px] leading-relaxed text-ink-faint">
              By submitting, you consent to the processing of this data per our{" "}
              <a
                href="/privacy"
                className="text-ink-muted underline underline-offset-2 hover:text-ink"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>

          {state.message && (
            <p
              className={`mt-4 flex items-center gap-2 text-sm ${
                state.ok ? "text-emerald-accent" : "text-amber-accent"
              }`}
            >
              {state.ok && <CheckCircle2 className="h-4 w-4" />}
              {state.message}
            </p>
          )}
        </form>

        <div className="panel flex flex-col justify-center p-6">
          <h3 className="text-sm font-medium text-ink">What happens next</h3>
          <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-ink-muted">
            <li className="flex gap-2">
              <span className="mono text-emerald-accent">01</span>
              Your inquiry is stored securely and routed to the right team.
            </li>
            <li className="flex gap-2">
              <span className="mono text-emerald-accent">02</span>
              We review scope, fit, and any open-source collaboration details.
            </li>
            <li className="flex gap-2">
              <span className="mono text-emerald-accent">03</span>
              We follow up at the email address you provide.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mono mb-1.5 block text-[11px] uppercase tracking-wider text-ink-muted"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-md border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-emerald-accent/60"
      />
    </div>
  );
}