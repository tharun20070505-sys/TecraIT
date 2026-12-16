"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { ClubWordmark } from "@/components/clubs/ClubWordmark";
import type { Club } from "@/types";
import { tracks } from "./tracks";
import s from "./Pathways.module.css";

type Chapter = Pick<
  Club,
  "slug" | "type" | "name" | "logoUrl" | "about" | "shortDescription"
>;

export function ClubsHomeSection({ clubs }: { clubs: Chapter[] }) {
  const [filter, setFilter] = useState("All");
  const [current, setCurrent] = useState("");
  const feature = useRef<HTMLDivElement>(null);
  const chapters = tracks.flatMap((track) => {
    const club = clubs.find((item) => item.slug === track.slug);
    if (!club) return [];
    const category = club.type === "technical" ? "Technical" : "Creative";
    return filter === "All" || category === filter
      ? [{ ...track, ...club, category }]
      : [];
  });
  const selected = chapters.find((c) => c.slug === current) ?? chapters[0];

  function spotlight(slug: string) {
    setCurrent(slug);
    feature.current?.focus({ preventScroll: true });
    feature.current?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section className={s.section} aria-labelledby="clubs-heading">
      <div className={s.inner}>
        <div className={s.head}>
          <div>
            <p className={s.label}>Student Engineering Societies</p>
            <h2 id="clubs-heading">Active Student Clubs and Chapters</h2>
            <p className={s.sub}>
              Find teammates for a coding sprint, an AI experiment, an
              exhibition or a film.
            </p>
          </div>
          <div className={s.controls}>
            <div className={s.filters} role="group" aria-label="Filter clubs">
              {["All", "Technical", "Creative"].map((label) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={label === filter}
                  onClick={() => {
                    setFilter(label);
                    setCurrent("");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link className={s.action} href="/clubs">
              View All Clubs <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        {selected && (
          <div
            ref={feature}
            tabIndex={-1}
            className={s.spot}
            id="chapter-spotlight"
          >
            <div className={s.scene}>
              <Image
                src="/images/pathways/clubs.webp"
                alt="Studio illustration with a camera, robot and digital drawing tablet"
                fill
                unoptimized
                sizes="(min-width: 1000px) 40vw, 100vw"
              />
            </div>
            <div className={s.story} aria-live="polite">
              <div className={s.meta}>
                <span className={s.badge}>Featured Chapter</span>
                <span>
                  <Clock size={15} />
                  {selected.slug === "technexus"
                    ? "Weekly code reviews"
                    : "Meeting times by enquiry"}
                </span>
              </div>
              <h3>
                <Link href={"/clubs/" + selected.slug}>
                  {selected.name} <ArrowRight size={24} />
                </Link>
              </h3>
              <p>{selected.about || selected.shortDescription}</p>
              <div className={s.tags}>
                {selected.highlights.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              <Link className={s.where} href="/contact">
                <MapPin size={16} /> Ask the IT department for the host lab and
                meeting time
              </Link>
            </div>
          </div>
        )}
        <div className={s.cards}>
          {chapters.map((c) => (
            <article key={c.slug} className={s.card}>
              <button
                type="button"
                className={s.logo}
                aria-label={"Feature " + c.name}
                aria-controls="chapter-spotlight"
                onClick={() => spotlight(c.slug)}
              >
                <ClubWordmark name={c.name} href={c.slug} url={c.logoUrl} />
              </button>
              <span className={s.category}>{c.category}</span>
              <h3>{c.name}</h3>
              <p>{c.shortDescription}</p>
              <Link
                href={"/clubs/" + c.slug}
                aria-label={"Explore Club: " + c.name}
                className={s.explore}
              >
                Explore Club <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
        <div
          className={s.directory}
          role="group"
          aria-label="Student chapters directory"
        >
          <p className={s.label}>Student Chapters Directory</p>
          {chapters.map(({ slug, name, icon: Icon }) => (
            <button
              key={slug}
              type="button"
              aria-pressed={selected?.slug === slug}
              aria-controls="chapter-spotlight"
              onClick={() => spotlight(slug)}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
