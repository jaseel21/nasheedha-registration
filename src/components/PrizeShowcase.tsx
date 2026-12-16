"use client";

import { useEffect, useRef, useState } from "react";
import { Award } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/config";

function PrizeCard({
  prize,
  index,
  stacked = false,
  onElement,
}: {
  prize: (typeof EVENT_CONFIG.prizes)[number];
  index: number;
  stacked?: boolean;
  onElement?: (element: HTMLDivElement | null) => void;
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
      ref={(element) => {
        cardRef.current = element;
        onElement?.(element);
      }}
      style={
        stacked
          ? {
              zIndex: index + 1,
              transform:
                index === 0
                  ? "translate3d(0,0,0) perspective(1400px) rotateX(0deg) scale(1)"
                  : "translate3d(0,130%,0) perspective(1400px) rotateX(22deg) scale(.9)",
            }
          : undefined
      }
      className={`${stacked ? "prize-stack-card" : "prize-card"} relative isolate flex min-h-36 flex-col items-center justify-center overflow-hidden rounded-2xl border p-3 text-center ${
        index === 0
          ? `prize-card-featured ${stacked ? "" : "z-10 order-1 min-h-36 sm:order-2 sm:min-h-40"} border-white/25 bg-gradient-to-b from-[#f16a28] via-[#c94a05] to-[#7f2604]`
          : `${stacked ? "" : index === 1 ? "order-2 sm:order-1" : "order-3 sm:order-3"} border-white/15 bg-gradient-to-b from-[#d34b25] via-[#972604] to-[#5e1608]`
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl"
      />
      <span className="relative rounded-full border border-white/25 bg-black/10 px-3 py-0.5 text-sm font-semibold tracking-wider text-white/90 sm:text-xs">
        {prize.placeShort}
      </span>
      <div className="relative mt-2 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 shadow-inner">
        <Award className="h-5 w-5 text-white" strokeWidth={1.7} />
      </div>
      <p className="relative mt-2 text-sm font-semibold text-white/90 sm:text-xs">
        {prize.place}
      </p>
      <p
        aria-label={`${prize.place}: ₹ ${new Intl.NumberFormat("en-IN").format(prize.numericAmount)}/-`}
        className="relative mt-1 text-2xl font-bold tabular-nums text-white sm:text-2xl"
      >
        ₹ {new Intl.NumberFormat("en-IN").format(amount)}/-
      </p>
    </div>
  );
}

export function PrizeShowcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stackedCards = useRef<(HTMLDivElement | null)[]>([]);
  const prizes = EVENT_CONFIG.prizes;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const clamp = (value: number, min: number, max: number) =>
      Math.min(Math.max(value, min), max);
    const paint = () => {
      frame = 0;
      const range = Math.max(track.offsetHeight - window.innerHeight, 1);
      const progress = clamp(
        (-track.getBoundingClientRect().top / range) * (prizes.length - 1),
        0,
        prizes.length - 1,
      );

      stackedCards.current.forEach((card, index) => {
        if (!card) return;
        if (reduceMotion.matches) {
          card.style.transform = "none";
          card.style.opacity = "1";
          card.style.setProperty("--prize-shade", "0");
          return;
        }

        const entering =
          index === 0 ? 1 : clamp(progress - (index - 1), 0, 1);
        const depth = clamp(progress - index, 0, 3);
        const eased = 1 - Math.pow(1 - entering, 3);
        const y = (1 - eased) * 130 - depth * 3.2;
        const scale = (1 - depth * 0.07) * (0.9 + 0.1 * eased);
        const rotateX = (1 - eased) * 22 - depth * 9;
        const rotateZ = (1 - eased) * (index % 2 ? 5 : -5);
        const opacity =
          depth > 2.6 ? clamp((3 - depth) / 0.4, 0, 1) : 1;

        card.style.transform = `translate3d(0, ${y}%, 0) perspective(1400px) rotateX(${rotateX}deg) rotateZ(${rotateZ}deg) scale(${scale})`;
        card.style.opacity = String(opacity);
        card.style.setProperty(
          "--prize-shade",
          String(Math.min(depth, 2) * 0.34),
        );
      });
    };

    const requestPaint = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", requestPaint, { passive: true });
    window.addEventListener("resize", requestPaint);
    reduceMotion.addEventListener("change", requestPaint);

    return () => {
      window.removeEventListener("scroll", requestPaint);
      window.removeEventListener("resize", requestPaint);
      reduceMotion.removeEventListener("change", requestPaint);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [prizes.length]);

  return (
    <section aria-labelledby="prizes-heading">
      <div className="hidden sm:block">
        <h2
          id="prizes-heading"
          className="text-center text-xl font-bold text-[#FAF5EC]"
        >
          Prizes
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3 sm:gap-6">
          {prizes.map((prize, index) => (
            <PrizeCard key={prize.place} prize={prize} index={index} />
          ))}
        </div>
      </div>

      <div
        ref={trackRef}
        className="prize-mobile-track sm:hidden"
        style={{ height: `calc(${prizes.length} * 100svh)` }}
      >
        <div className="prize-mobile-stage">
          <h2 id="prizes-heading-mobile" className="text-center text-xl font-bold text-[#FAF5EC]">
            Prizes
          </h2>
          <div className="prize-mobile-deck">
            {prizes.map((prize, index) => (
              <PrizeCard
                key={prize.place}
                prize={prize}
                index={index}
                stacked
                onElement={(element) => {
                  stackedCards.current[index] = element;
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
