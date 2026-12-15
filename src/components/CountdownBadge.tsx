"use client";

import { useEffect, useState } from "react";
import { EVENT_CONFIG } from "@/lib/config";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  expired: boolean;
}

function computeTimeLeft(): TimeLeft {
  const diff = new Date(EVENT_CONFIG.deadlineIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, expired: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, minutes, expired: false };
}

export function CountdownBadge() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const initial = setTimeout(() => {
      setTimeLeft(computeTimeLeft());
    }, 0);
    const id = setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 30000);
    return () => {
      clearTimeout(initial);
      clearInterval(id);
    };
  }, []);

  if (!timeLeft) {
    return (
      <span className="text-xs text-[#D6BFA9]">
        {EVENT_CONFIG.deadlineDisplay}
      </span>
    );
  }

  if (timeLeft.expired) {
    return (
      <span className="text-xs font-medium text-red-400">
        Closed ({EVENT_CONFIG.deadlineDisplay})
      </span>
    );
  }

  return (
    <span className="text-xs tabular-nums text-[#D6BFA9]">
      {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m remaining
    </span>
  );
}
