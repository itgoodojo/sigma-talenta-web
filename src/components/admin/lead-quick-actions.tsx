"use client";

import { useState } from "react";
import { Check, Copy, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lead } from "@/lib/types";

function waLink(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

export function LeadQuickActions({ lead }: { lead: Lead }) {
  const [copied, setCopied] = useState<string | null>(null);

  const topic = lead.leadType?.name ?? "your inquiry";
  const waText = `Halo ${lead.name}, terima kasih telah menghubungi Sigma Talenta Group. Kami sudah menerima pesan Anda terkait ${topic} dan akan segera menindaklanjuti.`;
  const emailSubject = `Re: ${topic} — Sigma Talenta Group`;
  const emailBody = `Dear ${lead.name},\n\nThank you for contacting Sigma Talenta Group regarding ${topic}. We have received your message and will get back to you shortly.\n\nBest regards,\nSigma Talenta Group`;

  const waHref = `${waLink(lead.whatsapp)}?text=${encodeURIComponent(waText)}`;
  const emailHref = lead.email
    ? `mailto:${lead.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`
    : null;

  async function copy(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline" className="h-9 rounded-full px-3.5">
          <a href={waHref} target="_blank" rel="noreferrer">
            <MessageCircle aria-hidden className="size-4" />
            WhatsApp
          </a>
        </Button>
        {emailHref ? (
          <Button asChild size="sm" variant="outline" className="h-9 rounded-full px-3.5">
            <a href={emailHref}>
              <Mail aria-hidden className="size-4" />
              Email
            </a>
          </Button>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 rounded-full px-3 text-xs"
          onClick={() => copy("wa", waText)}
        >
          {copied === "wa" ? (
            <Check aria-hidden className="size-3.5" />
          ) : (
            <Copy aria-hidden className="size-3.5" />
          )}
          {copied === "wa" ? "Copied WA template" : "Copy WA template"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 rounded-full px-3 text-xs"
          onClick={() => copy("email", emailBody)}
        >
          {copied === "email" ? (
            <Check aria-hidden className="size-3.5" />
          ) : (
            <Copy aria-hidden className="size-3.5" />
          )}
          {copied === "email" ? "Copied email template" : "Copy email template"}
        </Button>
      </div>
    </div>
  );
}
