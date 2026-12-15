"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/config";

export function WhatsappGroupCard() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EVENT_CONFIG.whatsappGroupLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="rounded-xl border border-[#4A2515] bg-[#261108] p-6">
      <div className="flex items-center justify-between gap-2 border-b border-[#3D1E10] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D97736]">
            Updates &amp; Schedule
          </p>
          <h3 className="mt-0.5 text-lg font-bold text-[#FAF5EC]">
            WhatsApp Group Link
          </h3>
        </div>
        <MessageCircle className="h-5 w-5 text-emerald-400" />
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#D6BFA9]">
        Join the official participants&apos; WhatsApp group for competition
        rules, reporting times, and announcements.
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <a
          href={EVENT_CONFIG.whatsappGroupLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166534]"
        >
          Join WhatsApp Group
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#4A2515] bg-[#1A0B05] px-3.5 py-2.5 text-xs font-medium text-[#FAF5EC] transition hover:bg-[#31160B]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-[#D6BFA9]" />
              Copy Link
            </>
          )}
        </button>
      </div>
    </div>
  );
}
