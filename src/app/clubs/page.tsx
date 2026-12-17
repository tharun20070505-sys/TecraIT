import type { Metadata } from "next";
import { ClubWordmark, clubKey } from "@/components/clubs/ClubWordmark";
import Link from "next/link";
import { PageBanner } from "@/components/common/PageBanner";
import { ClubFilter } from "./ClubFilter";
import { tracks } from "@/components/home/tracks";
import { LogoReel } from "@/components/reels/LogoReel";
import { getClubs, getLogoReelData } from "@/lib/db-data";
import { ArrowUpRight, CodeXml, Palette, Users } from "lucide-react";
import styles from "./directory.module.css";

function CoverArt({ variant }: { variant: string }) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 300 160"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {Array.from({ length: 30 }, (_, i) => {
        if (variant === "tech") {
          return (
            <rect
              key={i}
              x={74 + i * 3}
              y="14"
              width="126"
              height="126"
              rx="18"
              transform={`rotate(${i * 2 - 24} ${137 + i * 3} 77)`}
            />
          );
        }
        if (variant === "arts") {
          return (
            <path
              key={i}
              d={`M0 ${120 + i * 3} C100 ${-130 + i * 9} 150 ${300 - i * 7} 310 ${-60 + i * 6}`}
            />
          );
        }
        return (
          <ellipse
            key={i}
            cx="177"
            cy="80"
            rx="109"
            ry={variant === "media" ? 52 : 34}
            transform={`rotate(${i * 6} 177 80) translate(${variant === "media" ? 36 : 0} 0)`}
          />
        );
      })}
    </svg>
  );
}

export const metadata: Metadata = {
  title:
    "Department Clubs and Societies - Department of Information Technology",
  description:
    "Explore the technical and non-technical student clubs of the Department of Information Technology at Rathinam Institute of Technology: TechNexus, Aesthetic AI Club, Fine and Arts Club, and Media Club.",
};

export default async function ClubsOverviewPage() {
  const [clubs, reelData] = await Promise.all([getClubs(), getLogoReelData()]);
  return (
    <div className="w-full bg-ivory text-text">
      {/* 1. Page Banner */}
      <PageBanner
        title="Student Clubs and Societies"
        eyebrow="TECRA STUDENT LIFE"
        breadcrumbs={[{ label: "Clubs" }]}
        description="Build software, experiment with AI, exhibit your art or film campus events with fellow IT students."
      />

      <ClubFilter>
        {clubs.map((club) => {
          const technical = club.type === "technical";
          const Icon = technical ? CodeXml : Palette;
          const category = technical ? "Technical" : "Creative";
          const highlights = tracks.find(
            (t) => t.slug === club.slug,
          )?.highlights;
          const variant = clubKey(club.logoUrl, club.slug, club.name);
          return (
            <Link
              key={club.id}
              href={`/clubs/${club.slug}`}
              className={styles.card}
              data-category={category}
              data-art={variant}
              aria-label={`Explore club — ${club.name}`}
            >
              <div className={styles.cover}>
                <CoverArt variant={variant} />
                <div className={styles.logo}>
                  <ClubWordmark
                    url={club.logoUrl}
                    name={club.name}
                    href={club.slug}
                  />
                </div>
              </div>
              <div className={styles.body}>
                <span className={styles.category}>
                  <Icon size={16} aria-hidden />
                  {category}
                </span>
                <h3>{club.name}</h3>
                <p>{club.shortDescription}</p>
                {highlights ? (
                  <div className={styles.topics}>
                    {highlights.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className={styles.footer}>
                <Users size={16} aria-hidden />
                {club.members.length}{" "}
                {club.members.length === 1 ? "coordinator" : "coordinators"}
                <span>
                  Explore club <ArrowUpRight size={18} aria-hidden />
                </span>
              </div>
            </Link>
          );
        })}
      </ClubFilter>
      <div className={styles.join}>
        <div>
          <h2>Interested in joining?</h2>
          <p>
            Ask the IT department about meeting times and how to get involved.
          </p>
        </div>
        <Link href="/contact">
          Contact the department <ArrowUpRight size={18} />
        </Link>
      </div>
      <div className={styles.reel}>
        <LogoReel logos={reelData.items} settings={reelData.settings} />
      </div>
    </div>
  );
}
