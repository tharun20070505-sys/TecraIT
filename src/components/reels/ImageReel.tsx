"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import type { ReelImage } from "@/types";

interface ImageReelProps {
  images?: (ReelImage & { focalPoint?: { x: number; y: number } })[];
  speed?: "normal" | "slow";
  aspectRatio?: "video" | "wide" | "standard";
  theme?: "light" | "dark";
  hideIfEmpty?: boolean;
}

export function ImageReel({ images = [], aspectRatio = "video", hideIfEmpty = true }: ImageReelProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  if (!images.length) return hideIfEmpty ? null : <p>No images have been published.</p>;

  function scroll(direction: number) {
    const el = scrollContainerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("figure");
    el.scrollBy({left: direction * ((card?.offsetWidth ?? 320) + 16), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
  const aspect = { video: "aspect-video", wide: "aspect-[2/1]", standard: "aspect-[4/3]" }[aspectRatio];

  return (
    <div aria-label="Image gallery strip" className="min-w-0 w-full">
      <div className="mb-4 flex justify-end gap-2">
        <button type="button" onClick={()=>scroll(-1)} className="inline-flex size-11 items-center justify-center rounded-full border border-gold/50 bg-[#302923] text-orange-300" aria-label="Scroll images left"><ChevronLeft aria-hidden="true" size={20}/></button>
        <button type="button" onClick={()=>scroll(1)} className="inline-flex size-11 items-center justify-center rounded-full border border-gold/50 bg-[#302923] text-orange-300" aria-label="Scroll images right"><ChevronRight aria-hidden="true" size={20}/></button>
      </div>
      <div ref={scrollContainerRef} className="tecra-image-strip flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4" tabIndex={0} role="region" aria-label="Campus images, scroll horizontally">
        {images.map(item=>(
          <figure key={item.id} className="tecra-image-card shrink-0 snap-start overflow-hidden rounded-2xl border border-[#6f5b4b] bg-[#302923]">
            <div className={`relative w-full ${aspect} overflow-hidden bg-[#44372e]`}>
              {failed[item.url] ? <div className="flex h-full items-center justify-center gap-2 p-4 text-orange-200"><ImageOff aria-hidden="true" size={20}/> Image unavailable</div> :
                <Image src={item.url} alt={item.altText || item.caption || "Department image"} fill unoptimized loading="lazy" sizes="(max-width: 640px) 85vw, 380px" className="object-cover" onError={()=>setFailed(old=>({...old,[item.url]:true}))} style={{objectPosition:item.focalPoint?`${item.focalPoint.x}% ${item.focalPoint.y}%`:"50% 50%"}}/>}
            </div>
            <figcaption className="min-h-16 p-4 text-sm font-medium leading-relaxed text-white">{item.caption || item.altText || "Department image"}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
