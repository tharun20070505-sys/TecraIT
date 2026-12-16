"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

export function CardMotion() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    let stop = document.documentElement.dataset.cardsPaused === "true";
    try { stop = localStorage.getItem("tecra-cards-paused") === "true"; } catch {}
    document.documentElement.dataset.cardsPaused = String(stop);
    const frame = window.requestAnimationFrame(() => setPaused(stop));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function toggle() {
    document.documentElement.dataset.cardsPaused = String(!paused);
    try { localStorage.setItem("tecra-cards-paused", String(!paused)); } catch {}
    setPaused(!paused);
  }
  return (
    <div className="mt-3 motion-reduce:hidden">
      <button type="button" onClick={toggle}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 bg-ink/70 px-4 text-sm font-semibold text-white hover:bg-deep-navy">
        {paused ? <Play size={14} /> : <Pause size={14} />}
        {paused ? "Resume floating cards" : "Pause floating cards"}
      </button>
    </div>
  );
}
