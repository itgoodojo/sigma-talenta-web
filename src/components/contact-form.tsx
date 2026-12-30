"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitContact, type ContactFormState } from "@/actions/leads";
import { useI18n } from "@/i18n/provider";
import {
  FALLBACK_LEAD_TYPES,
  fallbackFieldLabel,
  type ContactLeadType,
  type ContactUtm,
} from "@/lib/lead-types";
import type { LeadFieldDef } from "@/lib/types";

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";
const labelClass = "block text-sm font-medium text-foreground/85";

function initialDetails(type: ContactLeadType): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of type.fieldSchema?.fields ?? []) {
    if (
      type.code === "GENERAL_CONTACT" &&
      field.key === "interest" &&
      field.type === "enum" &&
      (field.options ?? []).includes("GENERAL")
    ) {
      values[field.key] = "GENERAL";
    } else if (field.type === "multi_enum") {
      values[field.key] = [];
    } else if (field.type === "boolean") {
      values[field.key] = false;
    } else {
      values[field.key] = "";
    }
  }
  return values;
}

function buildDetails(
  fields: LeadFieldDef[],
  values: Record<string, unknown>,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    const value = values[field.key];
    if (field.type === "boolean") {
      payload[field.key] = Boolean(value);
    } else if (field.type === "number") {
      const raw = typeof value === "string" ? value.trim() : "";
      const number = raw === "" ? NaN : Number(raw);
      payload[field.key] = Number.isFinite(number) ? number : null;
    } else if (field.type === "multi_enum") {
      const list = Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
      payload[field.key] = list.length > 0 ? list : field.required ? [] : null;
    } else {
      const raw = typeof value === "string" ? value : "";
      payload[field.key] = raw.trim() === "" ? null : raw;
    }
  }
  return payload;
}

/** Remounts the form after a successful submit so state and inputs start fresh. */
export function ContactForm({
  sourceUrl,
  leadTypes,
  utm,
}: {
  sourceUrl: string;
  leadTypes?: ContactLeadType[];
  utm?: ContactUtm;
}) {
  const [round, setRound] = useState(0);
  return (
    <ContactFormInner
      key={round}
      sourceUrl={sourceUrl}
      leadTypes={leadTypes ?? FALLBACK_LEAD_TYPES}
      utm={utm}
      onReset={() => setRound((r) => r + 1)}
    />
  );
}

function ContactFormInner({
  sourceUrl,
  leadTypes,
  utm,
  onReset,
}: {
  sourceUrl: string;
  leadTypes: ContactLeadType[];
  utm?: ContactUtm;
  onReset: () => void;
}) {
  const { dict, locale } = useI18n();
  const t = dict.contact.form;
  const types = leadTypes.length > 0 ? leadTypes : FALLBACK_LEAD_TYPES;
  const [selectedCode, setSelectedCode] = useState(types[0].code);
  const selectedType = types.find((type) => type.code === selectedCode) ?? types[0];
  const fields = selectedType.fieldSchema?.fields ?? [];
  const emailRequired = selectedType.fieldSchema?.core?.emailRequired ?? true;
  const [details, setDetails] = useState<Record<string, unknown>>(() =>
    initialDetails(types[0]),
  );
  const [core, setCore] = useState({
    name: "",
    email: "",
    whatsapp: "",
    message: "",
    consent: false,
  });

  function updateCore(key: keyof typeof core, value: string | boolean) {
    setCore((current) => ({ ...current, [key]: value }));
  }

  const [state, setState] = useState<ContactFormState>({});
  const [pending, startTransition] = useTransition();

  const errorMessage =
    state.ok === false && state.code ? t.errors[state.code] : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await submitContact({}, formData);
      setState(result);
    });
  }

  function updateValue(key: string, value: unknown) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  function toggleMulti(key: string, option: string) {
    const current = details[key];
    const list = Array.isArray(current)
      ? current.filter((item): item is string => typeof item === "string")
      : [];
    updateValue(
      key,
      list.includes(option) ? list.filter((item) => item !== option) : [...list, option],
    );
  }

  function changeLeadType(code: string) {
    setSelectedCode(code);
    const next = types.find((type) => type.code === code) ?? types[0];
    setDetails(initialDetails(next));
  }

  function fieldLabel(field: LeadFieldDef): string {
    return fallbackFieldLabel(field, { company: t.company, interest: t.interest });
  }

  function optionLabel(field: LeadFieldDef, option: string): string {
    if (field.key === "interest") {
      const options = t.interestOptions as Record<string, string>;
      return options[option] ?? option;
    }
    return option;
  }

  if (state.ok) {
    return (
      <div role="status" className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <CheckCircle2 aria-hidden className="size-6 text-brand-deep" />
        <h2 className="mt-4 font-heading text-xl font-semibold text-ink">
          {t.successTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/70">
          {t.successLead}
        </p>
        <Button
          type="button"
          variant="brand-outline"
          size="cta"
          className="mt-6"
          onClick={onReset}
        >
          {t.sendAnother}
        </Button>
      </div>
    );
  }

  const detailsJson = JSON.stringify(buildDetails(fields, details));

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      <h2 className="font-heading text-xl font-semibold tracking-[-0.01em] text-ink">
        {t.title}
      </h2>
      <p className="mt-1.5 text-sm text-foreground/75">{t.lead}</p>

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
      <input type="hidden" name="leadTypeCode" value={selectedCode} />
      <input type="hidden" name="details" value={detailsJson} />
      {utm
        ? (["source", "medium", "campaign", "content", "term"] as const).map((key) =>
            utm[key] ? (
              <input
                key={key}
                type="hidden"
                name={`utm_${key}`}
                value={utm[key]}
              />
            ) : null,
          )
        : null}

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

      {types.length > 1 ? (
        <div className="mt-6">
          <label htmlFor="contact-lead-type" className={labelClass}>
            {t.leadType} <span className="text-brand-deep">*</span>
          </label>
          <select
            id="contact-lead-type"
            value={selectedCode}
            onChange={(event) => changeLeadType(event.target.value)}
            className={`${fieldClass} mt-1.5 h-10`}
          >
            {types.map((type) => (
              <option key={type.code} value={type.code}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            {t.name} <span className="text-brand-deep">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={150}
            autoComplete="name"
            value={core.name}
            onChange={(event) => updateCore("name", event.target.value)}
            className={`${fieldClass} mt-1.5 h-10`}
          />
        </div>

        <div>
          <label htmlFor="contact-email" className={labelClass}>
            {t.email} {emailRequired ? <span className="text-brand-deep">*</span> : null}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required={emailRequired}
            maxLength={255}
            autoComplete="email"
            value={core.email}
            onChange={(event) => updateCore("email", event.target.value)}
            className={`${fieldClass} mt-1.5 h-10`}
          />
        </div>

        <div>
          <label htmlFor="contact-whatsapp" className={labelClass}>
            {t.whatsapp} <span className="text-brand-deep">*</span>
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
            value={core.whatsapp}
            onChange={(event) => updateCore("whatsapp", event.target.value)}
            className={`${fieldClass} mt-1.5 h-10`}
          />
          <p id="contact-whatsapp-hint" className="mt-1.5 text-xs text-foreground/75">
            {t.whatsappHint}
          </p>
        </div>

        {fields.map((field) => {
          const id = `contact-field-${field.key}`;
          const label = fieldLabel(field);
          const fullWidth =
            field.type === "text" ||
            field.type === "enum" ||
            field.type === "multi_enum" ||
            field.type === "boolean";
          const value = details[field.key];

          if (field.type === "boolean") {
            return (
              <div key={field.key} className="sm:col-span-2">
                <label className="flex items-center gap-2.5 text-sm font-medium text-foreground/85">
                  <input
                    id={id}
                    type="checkbox"
                    required={field.required}
                    checked={Boolean(value)}
                    onChange={(event) => updateValue(field.key, event.target.checked)}
                    className="size-4 rounded border-input accent-primary"
                  />
                  {label}
                  {field.required ? <span className="text-brand-deep">*</span> : null}
                </label>
              </div>
            );
          }

          if (field.type === "multi_enum") {
            const selected = Array.isArray(value)
              ? value.filter((item): item is string => typeof item === "string")
              : [];
            return (
              <fieldset
                key={field.key}
                className={`${fullWidth ? "sm:col-span-2" : ""} min-w-0`}
                aria-required={field.required || undefined}
              >
                <legend className={labelClass}>
                  {label} {field.required ? <span className="text-brand-deep">*</span> : null}
                </legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {(field.options ?? []).map((option) => {
                    const optionId = `${id}-${option.replace(/[^a-zA-Z0-9]/g, "-")}`;
                    return (
                      <label
                        key={option}
                        htmlFor={optionId}
                        className="flex items-center gap-2 text-sm text-foreground/85"
                      >
                        <input
                          id={optionId}
                          type="checkbox"
                          checked={selected.includes(option)}
                          onChange={() => toggleMulti(field.key, option)}
                          className="size-4 rounded border-input accent-primary"
                        />
                        {option}
                      </label>
                    );
                  })}
                </div>
                {field.minItems ? (
                  <p className="mt-1.5 text-xs text-foreground/75">
                    Select at least {field.minItems}.
                  </p>
                ) : null}
              </fieldset>
            );
          }

          return (
            <div key={field.key} className={fullWidth ? "sm:col-span-2" : undefined}>
              <label htmlFor={id} className={labelClass}>
                {label} {field.required ? <span className="text-brand-deep">*</span> : null}
              </label>
              {field.type === "text" ? (
                <textarea
                  id={id}
                  rows={3}
                  required={field.required}
                  maxLength={field.maxLength ?? 5000}
                  value={typeof value === "string" ? value : ""}
                  onChange={(event) => updateValue(field.key, event.target.value)}
                  className={`${fieldClass} mt-1.5 py-2.5`}
                />
              ) : field.type === "enum" ? (
                <select
                  id={id}
                  required={field.required}
                  value={typeof value === "string" ? value : ""}
                  onChange={(event) => updateValue(field.key, event.target.value)}
                  className={`${fieldClass} mt-1.5 h-10`}
                >
                  <option value="" disabled={field.required}>
                    {t.selectPlaceholder}
                  </option>
                  {(field.options ?? []).map((option) => (
                    <option key={option} value={option}>
                      {optionLabel(field, option)}
                    </option>
                  ))}
                </select>
              ) : field.type === "number" ? (
                <input
                  id={id}
                  type="number"
                  step="any"
                  required={field.required}
                  value={typeof value === "string" ? value : ""}
                  onChange={(event) => updateValue(field.key, event.target.value)}
                  className={`${fieldClass} mt-1.5 h-10`}
                />
              ) : (
                <input
                  id={id}
                  type="text"
                  required={field.required}
                  maxLength={field.maxLength ?? 255}
                  value={typeof value === "string" ? value : ""}
                  onChange={(event) => updateValue(field.key, event.target.value)}
                  className={`${fieldClass} mt-1.5 h-10`}
                />
              )}
            </div>
          );
        })}

        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className={labelClass}>
            {t.message} <span className="text-brand-deep">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            aria-describedby="contact-message-hint"
            value={core.message}
            onChange={(event) => updateCore("message", event.target.value)}
            className={`${fieldClass} mt-1.5 py-2.5`}
          />
          <p id="contact-message-hint" className="mt-1.5 text-xs text-foreground/75">
            {t.messageHint}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2.5">
        <input
          id="contact-consent"
          name="consent"
          type="checkbox"
          required
          checked={core.consent}
          onChange={(event) => updateCore("consent", event.target.checked)}
          className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary"
        />
        <label
          htmlFor="contact-consent"
          className="text-sm leading-relaxed text-foreground/80"
        >
          {t.consentBefore}{" "}
          <Link
            href={`/${locale}/privacy-policy`}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand-deep underline underline-offset-2 transition-colors hover:text-primary"
          >
            {t.consentLink}
          </Link>
          {t.consentAfter}
        </label>
      </div>

      <Button type="submit" variant="brand" size="cta" disabled={pending} className="mt-7">
        {pending ? t.submitting : t.submit}
        <Send aria-hidden />
      </Button>
    </form>
  );
}
