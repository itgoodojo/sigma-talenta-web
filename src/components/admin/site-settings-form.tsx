"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import {
  updateSiteSettings,
  type SiteSettingsFormState,
} from "@/actions/site-settings";
import type { SiteSettings, SocialLink } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormError, FormSection } from "@/components/admin/form-controls";

export function SiteSettingsForm({ settings }: { settings: SiteSettings }) {
  const [contactEmail, setContactEmail] = useState(settings.contactEmail ?? "");
  const [contactPhone, setContactPhone] = useState(settings.contactPhone ?? "");
  const [contactAddressEn, setContactAddressEn] = useState(
    settings.contactAddressEn ?? "",
  );
  const [contactAddressId, setContactAddressId] = useState(
    settings.contactAddressId ?? "",
  );
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(
    settings.socialLinks ?? [],
  );
  const [state, setState] = useState<SiteSettingsFormState>({});
  const [pending, startTransition] = useTransition();

  function updateLink(index: number, patch: Partial<SocialLink>) {
    setSocialLinks((current) =>
      current.map((link, i) => (i === index ? { ...link, ...patch } : link)),
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateSiteSettings({}, formData);
      if (result?.error) setState(result);
    });
  }

  const socialJson = JSON.stringify(socialLinks);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(18,51,44,0.04)] sm:p-6"
    >
      <input type="hidden" name="socialLinks" value={socialJson} />

      <FormSection
        title="Contact details"
        description="Shown on the public contact page, footer, and Organization JSON-LD. Leave a field empty to use the built-in fallback."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Contact email"
            htmlFor="settings-email"
            hint="Fallback: solutions@sigma-talenta.com"
          >
            <Input
              id="settings-email"
              name="contactEmail"
              type="email"
              maxLength={255}
              value={contactEmail}
              onChange={(event) => setContactEmail(event.target.value)}
              placeholder="solutions@sigma-talenta.com"
              className="h-9 rounded-lg"
            />
          </Field>
          <Field
            label="Contact phone"
            htmlFor="settings-phone"
            hint="Display number; the tel: link is derived automatically."
          >
            <Input
              id="settings-phone"
              name="contactPhone"
              type="tel"
              maxLength={50}
              value={contactPhone}
              onChange={(event) => setContactPhone(event.target.value)}
              placeholder="0817-7080-9009"
              className="h-9 rounded-lg"
            />
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="Address — English"
              htmlFor="settings-address-en"
              hint="Max 1000 characters. Used on /en/contact, footer EN, and JSON-LD EN."
            >
              <Textarea
                id="settings-address-en"
                name="contactAddressEn"
                rows={2}
                maxLength={1000}
                value={contactAddressEn}
                onChange={(event) => setContactAddressEn(event.target.value)}
                className="min-h-16 rounded-lg"
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field
              label="Address — Bahasa Indonesia"
              htmlFor="settings-address-id"
              hint="Max 1000 characters. Used on /id/contact, footer ID, and JSON-LD ID."
            >
              <Textarea
                id="settings-address-id"
                name="contactAddressId"
                rows={2}
                maxLength={1000}
                value={contactAddressId}
                onChange={(event) => setContactAddressId(event.target.value)}
                className="min-h-16 rounded-lg"
              />
            </Field>
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Social links"
        description="Shown in the footer and added to Organization JSON-LD (sameAs). Maximum 10 links with http:// or https:// URLs."
      >
        {socialLinks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">
            No social links yet.
          </p>
        ) : (
          <div className="space-y-3">
            {socialLinks.map((link, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end"
              >
                <Field label={`Label ${index + 1}`} htmlFor={`social-label-${index}`}>
                  <Input
                    id={`social-label-${index}`}
                    value={link.label}
                    onChange={(event) =>
                      updateLink(index, { label: event.target.value })
                    }
                    required
                    maxLength={60}
                    placeholder="LinkedIn"
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Field label={`URL ${index + 1}`} htmlFor={`social-url-${index}`}>
                  <Input
                    id={`social-url-${index}`}
                    type="url"
                    value={link.url}
                    onChange={(event) =>
                      updateLink(index, { url: event.target.value })
                    }
                    required
                    maxLength={500}
                    placeholder="https://www.linkedin.com/company/…"
                    className="h-9 rounded-lg"
                  />
                </Field>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove social link ${index + 1}`}
                  onClick={() =>
                    setSocialLinks((current) => current.filter((_, i) => i !== index))
                  }
                  className="h-9 w-9 rounded-full p-0 text-destructive hover:text-destructive"
                >
                  <Trash2 aria-hidden className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={socialLinks.length >= 10}
            onClick={() =>
              setSocialLinks((current) => [...current, { label: "", url: "" }])
            }
            className="h-9 rounded-full px-4"
          >
            <Plus aria-hidden className="size-4" />
            Add social link
          </Button>
          {socialLinks.length >= 10 ? (
            <span className="ml-2 text-xs text-muted-foreground">
              Maximum 10 links reached.
            </span>
          ) : null}
        </div>
      </FormSection>

      {state.error ? <FormError message={state.error} /> : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
        <Button
          type="submit"
          disabled={pending}
          className="h-10 rounded-full px-6 text-sm font-semibold"
        >
          {pending ? "Saving…" : "Save settings"}
        </Button>
        <Button asChild variant="outline" className="h-10 rounded-full px-5">
          <Link href="/admin">Cancel</Link>
        </Button>
        <p className="text-xs text-muted-foreground">
          Saving revalidates public pages and JSON-LD.
        </p>
      </div>
    </form>
  );
}
