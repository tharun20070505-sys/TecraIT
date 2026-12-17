"use client";

import { useState, type ReactNode } from "react";
import styles from "./directory.module.css";

export function ClubFilter({ children }: { children: ReactNode }) {
  const [filter, select] = useState("All");
  return (
    <div className={styles.directory} data-filter={filter}>
      <div className={styles.bar}>
        <h2>Find your club</h2>
        <div role="group" aria-label="Filter clubs">
          {["All", "Technical", "Creative"].map((label) => (
            <button
              key={label}
              type="button"
              aria-pressed={filter === label}
              onClick={() => select(label)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.cards}>{children}</div>
    </div>
  );
}
