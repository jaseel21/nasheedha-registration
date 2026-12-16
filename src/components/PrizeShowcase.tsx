"use client";

import { useEffect, useRef, useState } from "react";
import { Award } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/config";

function PrizeCard({
  prize,
  index,
}: {
  prize: (typeof EVENT_CONFIG.prizes)[number];
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [amount, setAmount] = useState(0);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    let frame = 0;
    const target = prize.numericAmount;
    const duration = 1500;

    const animate = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAmount(Math.round(target * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAmount(target);
      return;
    }

    if (!("IntersectionObserver" in window)) {
      animate();
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(card);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [prize.numericAmount]);

  return (
    <div
      ref={cardRef}
      className={`prize-card relative isolate flex min-h-56 flex-col items-center justify-center overflow-hidden rounded-2xl border p-5 text-center ${
        index === 0
          ? "prize-card-featured z-10 order-1 min-h-56 border-white/25 bg-gradient-to-b from-[#f16a28] via-[#c94a05] to-[#7f2604] sm:order-2 sm:min-h-64"
          : index === 1
            ? "order-2 border-white/15 bg-gradient-to-b from-[#d34b25] via-[#972604] to-[#5e1608] sm:order-1"
            : "order-3 border-white/15 bg-gradient-to-b from-[#d34b25] via-[#972604] to-[#5e1608] sm:order-3"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl"
      />
      <span className="relative rounded-full border border-white/25 bg-black/10 px-4 py-1 text-xs font-semibold tracking-wider text-white/90">
        {prize.placeShort}
      </span>
      <div className="relative mt-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/10 shadow-inner">
        <Award className="h-8 w-8 text-white" strokeWidth={1.7} />
      </div>
      <p className="relative mt-3 text-sm font-semibold text-white/90">
        {prize.place}
      </p>
      <p
        aria-label={`${prize.place}: ₹ ${new Intl.NumberFormat("en-IN").format(prize.numericAmount)}/-`}
        className="relative mt-1 text-2xl font-bold tabular-nums text-white sm:text-3xl"
      >
        ₹ {new Intl.NumberFormat("en-IN").format(amount)}/-
      </p>
    </div>
  );
}

export function PrizeShowcase() {
  return (
    <section aria-labelledby="prizes-heading">
      <h2
        id="prizes-heading"
        className="text-center text-xl font-bold text-[#FAF5EC]"
      >
        Prizes
      </h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-3 sm:gap-6">
        {EVENT_CONFIG.prizes.map((prize, index) => (
          <PrizeCard key={prize.place} prize={prize} index={index} />
        ))}
      </div>
    </section>
  );
}
