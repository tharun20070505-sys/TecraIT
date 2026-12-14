"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { HeroTitleFade } from "./HeroTitleFade";

interface HeroSectionProps {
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
      <div className="relative z-10 w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto flex flex-col items-start justify-center gap-5 pt-64 lg:pt-40 pb-24">
        <div className="flex flex-col gap-5 lg:w-[68%]">
        <HeroTitleFade
          paused={paused}
          lineOne={lineOne}
          lineTwo={lineTwo}
          secondsPerText={secondsPerText}
        />
        <p className="max-w-xl border-l-4 border-black bg-white/90 px-4 py-2 font-serif text-lg font-semibold italic sm:text-2xl">“Bring TECRA the question you kept thinking about after class.”</p>
        </div>
        <div aria-hidden="true" className="tecra-art">
          <div className="tecra-cube" style={{ animationPlayState: paused ? "paused" : "running" }}>
            {["</>", "IT", "{ }", "01", "T", "++"].map((label, i) => (
              <span key={label} style={{
                transform: (i < 4 ? "rotateY(" + i * 90 + "deg)" : i === 4 ? "rotateX(90deg)" : "rotateX(-90deg)") + " translateZ(calc(var(--edge) / 2))"
              }}>{label}</span>
            ))}
          </div>
        </div>
        <style>{`
          .tecra-art{--edge:clamp(64px,18vw,92px);width:var(--edge);height:var(--edge);perspective:850px;align-self:flex-end;margin:calc(var(--edge)*.45);pointer-events:none}
          .tecra-cube{height:100%;transform-style:preserve-3d;transform:rotateX(-24deg) rotateY(32deg);animation:tecra-spin 24s linear infinite}
          .tecra-cube span{position:absolute;inset:0;display:grid;place-items:center;backface-visibility:hidden;border:1px solid #fff;border-radius:5%;background:linear-gradient(135deg,#405268ed,#08182eed 65%,#263444ee);box-shadow:inset 0 0 0 4px #ffffff26,inset 0 0 24px #afddff40;color:#ffe1a0;font:bold calc(var(--edge)*.37)/1 monospace;letter-spacing:-.06em}
          .tecra-cube span:nth-child(odd){background:linear-gradient(135deg,#fffdf7f5,#d5c6a5ed);color:#12233a}
          @keyframes tecra-spin{from{transform:rotateX(-24deg) rotateY(32deg)}to{transform:rotateX(-24deg) rotateY(392deg)}}
          @media(min-width:1024px){.tecra-art{--edge:min(15vw,240px);position:absolute;right:5%;top:52%;transform:translateY(-50%);margin:0}}
          @media(prefers-reduced-motion:reduce){.tecra-cube{animation:none}}
        `}</style>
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
