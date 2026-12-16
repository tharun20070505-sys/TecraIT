"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./Academics.module.css";

export function AcademicSection({
  children,
  id,
  heading,
  metrics = false,
}: {
  children: ReactNode;
  id?: string;
  heading?: string;
  metrics?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const target = ref.current;
    if (!target || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    let frame = 0;
    let revealed = false;
    const diagram = id === "curriculum-lab";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (diagram) target.style.setProperty("--diagram-state", entry.isIntersecting ? "running" : "paused");
        if (!entry.isIntersecting || revealed) return;
        revealed = true;
        if (!diagram) observer.disconnect();
        if (reduced.matches) return;
        target.classList.add(s.enter);
        if (!metrics) return;
        const numbers = Array.from(
          target.querySelectorAll<HTMLElement>("[data-count]"),
        );
        const start = performance.now();
        function tick(now: number) {
          const t = reduced.matches
            ? 1
            : Math.min(1, Math.max(0, (now - start) / 1100));
          numbers.forEach((el) => {
            el.textContent = String(
              Math.round(Number(el.dataset.count) * (1 - (1 - t) ** 3)),
            );
          });
          if (t < 1) frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0 },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      target.classList.remove(s.enter);
      if (diagram) target.style.removeProperty("--diagram-state");
    };
  }, [metrics, id]);
  return (
    <section
      id={id}
      ref={ref}
      className={s.band + (metrics ? " " + s.metrics : "")}
      aria-labelledby={heading}
      aria-label={metrics ? "Department metrics" : undefined}
    >
      <div className={s.inner}>{children}</div>
    </section>
  );
}
