"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";

export function PosterModal({
  compact = false,
  image = "/poster.jpeg",
}: {
  compact?: boolean;
  image?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          compact
            ? "inline-flex items-center gap-1.5 text-xs font-medium text-[#D6BFA9] transition hover:text-[#FAF5EC]"
            : "inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#4A2515] bg-[#261108] px-6 py-3.5 text-sm font-medium text-[#FAF5EC] transition hover:border-[#6B3720] hover:bg-[#31160B] sm:flex-1"
        }
      >
        <Maximize2 className="h-3.5 w-3.5 text-[#F6E595]" />
        View Poster
      </button>

      {open && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-lg overflow-hidden rounded-xl border border-[#4A2515] bg-[#1A0B05] p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close poster preview"
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#4A2515] bg-[#1A0B05]/95 text-[#FAF5EC] transition hover:bg-[#2F150A]"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt="All Kerala Arabic Nasheed Competition Official Poster"
              className="max-h-[84vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      , document.body)}
    </>
  );
}
