"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitContact, type ContactFormState } from "@/actions/leads";
import { useI18n } from "@/i18n/provider";

const INTERESTS = ["GENERAL", "PROFESSIONAL", "MANPOWER", "HOSPITALITY"] as const;

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";
const labelClass = "block text-sm font-medium text-foreground/85";

/** Remounts the form after a successful submit so state and inputs start fresh. */
export function ContactForm({ sourceUrl }: { sourceUrl: string }) {
  const [round, setRound] = useState(0);
  return <ContactFormInner key={round} sourceUrl={sourceUrl} onReset={() => setRound((r) => r + 1)} />;
}

function ContactFormInner({
  sourceUrl,
  onReset,
}: {
  sourceUrl: string;
  onReset: () => void;
}) {
  const { dict } = useI18n();
  const t = dict.contact.form;

  const [state, action, pending] = useActionState<ContactFormState, FormData>(
    submitContact,
    {},
  );

  const errorMessage =
    state.ok === false && state.code ? t.errors[state.code] : null;

  if (state.ok) {
    return (
      <div role="status" className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <CheckCircle2 aria-hidden className="size-6 text-brass-deep" />
        <h2 className="mt-4 font-heading text-xl font-semibold text-navy">
          {t.successTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/70">
          {t.successLead}
        </p>
        <Button
          type="button"
          variant="brass-outline"
          size="cta"
          className="mt-6"
          onClick={onReset}
        >
          {t.sendAnother}
        </Button>
      </div>
    );
  }

  return (
    <form
      action={action}
      className="rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      <h2 className="font-heading text-xl font-semibold tracking-[-0.01em] text-navy">
        {t.title}
      </h2>
      <p className="mt-1.5 text-sm text-foreground/65">{t.lead}</p>

      {errorMessage ? (
        <p
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {errorMessage}
        </p>
      ) : null}

      <input type="hidden" name="sourceUrl" value={sourceUrl} />

      {/* Honeypot: visually hidden, must stay empty */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            {t.name} <span className="text-brass-deep">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={150}
            autoComplete="name"
            className={`${fieldClass} mt-1.5 h-10`}
          />
        </div>

        <div>
          <label htmlFor="contact-email" className={labelClass}>
            {t.email} <span className="text-brass-deep">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={255}
            autoComplete="email"
            className={`${fieldClass} mt-1.5 h-10`}
          />
        </div>

        <div>
          <label htmlFor="contact-whatsapp" className={labelClass}>
            {t.whatsapp} <span className="text-brass-deep">*</span>
          </label>
          <input
            id="contact-whatsapp"
            name="whatsapp"
            type="tel"
            required
            inputMode="tel"
            pattern="[+0-9][0-9\s\-]{7,31}"
            placeholder="0817-7080-9009"
            autoComplete="tel"
            aria-describedby="contact-whatsapp-hint"
            className={`${fieldClass} mt-1.5 h-10`}
          />
          <p id="contact-whatsapp-hint" className="mt-1.5 text-xs text-foreground/60">
            {t.whatsappHint}
          </p>
        </div>

        <div>
          <label htmlFor="contact-company" className={labelClass}>
            {t.company}
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            maxLength={200}
            autoComplete="organization"
            className={`${fieldClass} mt-1.5 h-10`}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-interest" className={labelClass}>
            {t.interest}
          </label>
          <select
            id="contact-interest"
            name="interest"
            defaultValue="GENERAL"
            className={`${fieldClass} mt-1.5 h-10`}
          >
            {INTERESTS.map((value) => (
              <option key={value} value={value}>
                {t.interestOptions[value]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className={labelClass}>
            {t.message} <span className="text-brass-deep">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            aria-describedby="contact-message-hint"
            className={`${fieldClass} mt-1.5 py-2.5`}
          />
          <p id="contact-message-hint" className="mt-1.5 text-xs text-foreground/60">
            {t.messageHint}
          </p>
        </div>
      </div>

      <Button type="submit" variant="brass" size="cta" disabled={pending} className="mt-7">
        {pending ? t.submitting : t.submit}
        <Send aria-hidden />
      </Button>
    </form>
  );
}
