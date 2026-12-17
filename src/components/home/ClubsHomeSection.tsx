"use client";

import frames from "./Frames.module.css";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight, MapPin } from "lucide-react";
import { ClubWordmark } from "@/components/clubs/ClubWordmark";
import type { Club } from "@/types";
import { tracks } from "./tracks";
import s from "./ClubsHome.module.css";

type Chapter = Pick<
  Club,
  "slug" | "type" | "name" | "logoUrl" | "about" | "shortDescription"
>;

export function ClubsHomeSection({ clubs }: { clubs: Chapter[] }) {
  const [filter, setFilter] = useState("All");
  const [current, setCurrent] = useState("");
  const chapters = tracks.flatMap((track) => {
    const club = clubs.find((item) => item.slug === track.slug);
    if (!club) return [];
    const category = club.type === "technical" ? "Technical" : "Creative";
    return filter === "All" || category === filter
      ? [{ ...track, ...club, category }]
      : [];
  });
  const selected = chapters.find((c) => c.slug === current) ?? chapters[0];

  return (
    <div role="region" aria-labelledby="clubs-heading" className={s.root}>
      <div className={s.head}>
        <div>
          <span className={s.label}>Student life</span>
          <h2 id="clubs-heading">Clubs &amp; Chapters</h2>
        </div>
        <Link href="/clubs">View all clubs <ArrowRight size={18} /></Link>
      </div>
      <div className={s.layout}>
        <div className={s.list}>
          <div className={s.filters} role="group" aria-label="Filter clubs">
            {["All", "Technical", "Creative"].map((label) => (
              <button key={label} type="button" aria-pressed={label === filter}
                onClick={() => { setFilter(label); setCurrent(""); }}>
                {label}
              </button>
            ))}
          </div>
          {chapters.map(({ slug, name, category, icon: Icon }) => (
            <button key={slug} className={s.row} data-club={slug}
              aria-pressed={selected?.slug === slug} aria-controls="chapter-spotlight"
              type="button" onClick={() => setCurrent(slug)}>
              <span className={s.icon}><Icon size={25} aria-hidden /></span>
              <span><small>{category}</small>{name}</span>
              <ChevronRight size={20} aria-hidden />
            </button>
          ))}
          {!selected && <p>No clubs in this category yet.</p>}
        </div>
        <div className={s.feature} id="chapter-spotlight" aria-live="polite">
          <div className={frames.club}>
            <Image src="/images/pathways/clubs.webp" fill unoptimized alt="" className="object-cover" />
          </div>
          {selected && (
            <>
              <div className={s.logo}>
                <ClubWordmark name={selected.name} href={selected.slug} url={selected.logoUrl} />
              </div>
              <div className={s.story}>
                <h3>{selected.name}</h3>
                <p>{selected.about || selected.shortDescription}</p>
                <div className={s.tags}>
                  {selected.highlights.map(item => <span key={item}>{item}</span>)}
                </div>
                <div className={s.links}>
                  <Link href={"/clubs/" + selected.slug} aria-label={"Explore " + selected.name}>
                    Explore club <ArrowUpRight size={18} />
                  </Link>
                  <Link href="/contact"><MapPin size={16} /> Ask about meetings</Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
