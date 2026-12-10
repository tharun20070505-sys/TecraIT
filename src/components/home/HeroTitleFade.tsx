"use client";

import { useEffect, useState } from "react";

interface TitleProps {
  manualPaused?: boolean;
  paused?: boolean;
  lineOne?: string;
  lineTwo?: string;
  secondsPerText?: number;
}

export function HeroTitleFade({
  paused = false,
  manualPaused = false,
  lineOne = "TECRA",
  lineTwo = "Department of Information Technology",
  secondsPerText = 3,
}: TitleProps) {
  const title = lineOne.trim() || "TECRA";
  const letters = Array.from(title);
  const [count, setCount] = useState(1);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || manualPaused || reduceMotion) return;
    const complete = count >= letters.length;
    const timer = window.setTimeout(
      () => setCount(complete ? 1 : count + 1),
      complete ? 1000 * Math.max(2, secondsPerText) : 150
    );
    return () => window.clearTimeout(timer);
  }, [count, letters.length, manualPaused, paused, reduceMotion, secondsPerText]);

  return (
    <h1 className="max-w-5xl text-black [text-shadow:0_1px_6px_rgba(255,255,255,0.9)]">
      <span className="sr-only">{title}</span>
      <span aria-hidden="true" className="block origin-left -skew-x-6 font-heading text-[clamp(4rem,14vw,12rem)] font-black leading-[0.86] tracking-[-0.075em] [text-shadow:1px_1px_white,3px_3px_black]">
        <span className="motion-reduce:hidden">{manualPaused ? title : letters.slice(0, count).join("")}<span className="ml-1 inline-block h-[0.78em] w-[0.055em] bg-black" /></span>
        <span className="hidden motion-reduce:inline">{title}</span>
      </span>
      <span className="mt-3 block font-heading text-[clamp(1.25rem,3.2vw,3rem)] font-bold leading-tight">{lineTwo}</span>
    </h1>
  );
}
