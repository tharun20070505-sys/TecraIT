"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import type { HeroSlide } from "@/types";
import { HeroTitleFade } from "./HeroTitleFade";

interface HeroSectionProps {
  slides: HeroSlide[];
  intervalSeconds: number;
  overlayMinimum: number;
  initialIndex: number;
  lineOne?: string;
  lineTwo?: string;
  secondsPerText?: number;
}

export function HeroSection({
  lineOne = "TECRA",
  lineTwo = "Department of Information Technology",
  secondsPerText = 3,
}: HeroSectionProps) {
  const posterRef = useRef<HTMLElement>(null);
  const [manualPaused, setManualPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [posterVisible, setPosterVisible] = useState(true);
  const paused = manualPaused || tabHidden || !posterVisible;

  useEffect(() => {
    const poster = posterRef.current;
    if (!poster) return;
    const observer = new IntersectionObserver(
      ([entry]) => setPosterVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.01 }
    );
    observer.observe(poster);

    const onVisibilityChange = () => setTabHidden(document.hidden);
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <section
      ref={posterRef}
      className="relative w-full min-h-svh flex items-center text-black overflow-hidden border-b border-sand/20"
      aria-label="Department Hero Poster"
    >
      <div className="relative z-10 w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto flex flex-col items-start justify-center gap-5 pt-40 pb-24">
        <nav aria-label="Student association and club" className="flex w-fit max-w-full items-stretch divide-x divide-black/20 rounded-sm bg-white/90 shadow-sm">
          <Link href="/student-life/it-association" className="flex flex-col items-center justify-center gap-1 px-4 py-2 text-xs font-bold sm:px-6">
            <Image src="/images/logos/tecra-flame.webp" alt="" width={60} height={60} className="h-12 w-16 object-contain sm:h-16" />
            TECRA Association
          </Link>
          <Link href="/clubs/technexus" className="flex flex-col items-center justify-center gap-1 px-4 py-2 text-xs font-bold sm:px-6">
            <Image src="/images/clubs/technexus-brand.webp" alt="" width={120} height={60} className="h-12 w-24 object-contain sm:h-16 sm:w-28" />
            TechNexus Club
          </Link>
        </nav>
        <HeroTitleFade
          paused={paused}
          lineOne={lineOne}
          lineTwo={lineTwo}
          secondsPerText={secondsPerText}
        />
        <p className="max-w-xl border-l-4 border-black bg-white/90 px-4 py-2 font-serif text-lg italic sm:text-2xl">“Bring TECRA the question you kept thinking about after class.”</p>
      </div>

      <button
        type="button"
        onClick={() => setManualPaused((current) => !current)}
        aria-label={manualPaused ? "Play hero animation" : "Pause hero animation"}
        aria-pressed={manualPaused}
        className="absolute bottom-6 left-[clamp(20px,3.5vw,64px)] z-20 flex h-11 w-11 items-center justify-center rounded-full border border-sand/40 bg-midnight/85 text-gold backdrop-blur-xs transition-colors motion-reduce:hidden hover:bg-deep-navy hover:text-white focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2"
      >
        {manualPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
      </button>
    </section>
  );
}
