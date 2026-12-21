"use client";
import Link from "next/link";

import { useState, type ReactNode } from "react";
import styles from "./directory.module.css";

export function ClubFilter({ children }: { children: ReactNode }) {
  const [filter, select] = useState("All");
  return (
    <div className={styles.directory} data-filter={filter}>
      <div className={styles.bar}>
        <h2>Find your club</h2>
        <Link className="rounded-full bg-white px-5 py-3 font-bold text-black" href="/student">Student dashboard ↗</Link>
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
