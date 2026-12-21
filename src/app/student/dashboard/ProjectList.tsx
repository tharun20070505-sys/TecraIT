"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("club-progress", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("club-progress", refresh);
  };
}

export function ProjectList({
  clubId,
  storageKey,
  titles,
}: {
  clubId: string;
  storageKey: string;
  titles: string[];
}) {
  const [failed, setFailed] = useState(false);
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(storageKey) || "[]";
      } catch {
        return "[]";
      }
    },
    () => "",
  );
  let done: string[] = [];
  try {
    const saved: unknown = JSON.parse(raw || "[]");
    if (Array.isArray(saved))
      done = titles.filter((title) => saved.includes(title));
  } catch {
    /* Ignore damaged browser data. */
  }
  function update(title: string, checked: boolean) {
    try {
      const next = checked
        ? [...done, title]
        : done.filter((item) => item !== title);
      localStorage.setItem(storageKey, JSON.stringify(next));
      setFailed(false);
      window.dispatchEvent(new Event("club-progress"));
    } catch {
      setFailed(true);
    }
  }
  return (
    <fieldset className="min-w-0 rounded-xl bg-slate-950/50 p-4">
      <legend className="sr-only">Capstone projects for {clubId}</legend>
      <div className="flex items-center justify-between gap-2 font-bold">
        <span>Capstone projects</span>
        <span aria-live="polite" className="text-sm text-blue-200">
          {done.length} of {titles.length}
        </span>
      </div>
      <progress
        aria-label="Completed projects"
        className="my-2 block h-1.5 w-full accent-emerald-400"
        value={done.length}
        max={titles.length}
      />
      {titles.map((title, i) => (
        <div
          key={title}
          className="flex items-center gap-2 border-b border-white/10"
        >
          <label className="flex min-h-12 grow cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              disabled={!raw}
              className="size-5 shrink-0 accent-emerald-400"
              checked={done.includes(title)}
              onChange={(e) => update(title, e.target.checked)}
            />
            <span className={done.includes(title) ? "text-emerald-200" : ""}>
              {title}
            </span>
          </label>
          <Link
            href={`/clubs/${clubId}#project-${i + 1}`}
            aria-label={"Read brief for " + title}
            className="flex min-h-11 items-center text-sm text-blue-200"
          >
            Brief <ArrowUpRight size={16} />
          </Link>
        </div>
      ))}
      {failed ? (
        <p className="mt-3 text-sm text-red-200" role="alert">
          Couldn’t save progress. Enable storage in this browser and retry.
        </p>
      ) : (
        <p className="mt-3 text-xs text-slate-400">
          Check off finished projects. Saved in this browser only.
        </p>
      )}
    </fieldset>
  );
}
