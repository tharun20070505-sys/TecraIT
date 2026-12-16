"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home.module.css";

export function PaperStack({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stack = root.current;
    if (!stack || typeof ResizeObserver === "undefined") return;

    // Measure content instead of fixing panel heights. Clubs and events stream in later.
    const sizes = new ResizeObserver(entries => {
      for (const entry of entries) {
        const sheet = entry.target as HTMLElement;
        const height = entry.borderBoxSize?.[0]?.blockSize ?? sheet.offsetHeight;
        sheet.style.setProperty("--sheet-height", height + "px");
      }
    });
    function observeSheets() {
      sizes.disconnect();
      stack?.querySelectorAll(":scope > section").forEach(sheet => sizes.observe(sheet));
    }
    const changes = new MutationObserver(observeSheets);
    changes.observe(stack, { childList: true });
    observeSheets();
    return () => {
      sizes.disconnect();
      changes.disconnect();
    };
  }, []);

  return <div ref={root} className={styles.home}>{children}</div>;
}
