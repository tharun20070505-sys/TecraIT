import Image from "next/image";
import { Palette, Clapperboard } from "lucide-react";

export function clubKey(url: string, href = "", name = "") {
  const key = [url, href, name].join(" ").toLowerCase().replace(/[^a-z]/g, "");
  if (key.includes("aestheticai")) return "ai";
  if (key.includes("finearts") || key.includes("fineandarts")) return "arts";
  if (key.includes("mediaclub")) return "media";
  if (key.includes("technexus")) return "tech";
  return "";
}

export function ClubWordmark({ url, name, href }: { url: string; name: string; href?: string }) {
  const key = clubKey(url, href, name);
  const Icon = key === "arts" ? Palette : Clapperboard;
  const accent = key === "arts" ? "var(--rit-lime-text, #c6d775)" : "var(--rit-magenta-text, #f1a6e2)";
  const textMark = key === "arts" || key === "media";
  return (
    <span role="img" aria-label={name + " logo"} className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl" style={{ background: "transparent" }}>
      <span className="relative flex h-[90%] w-[90%] max-w-[260px] items-center justify-center" style={{ containerType: "inline-size", background: textMark ? "transparent" : "#d8d8d8", borderRadius: 12, padding: 8, maxWidth: textMark ? 260 : 200, height: textMark ? "90%" : "78%" }}>
        {key === "arts" || key === "media" ? (
          <span aria-hidden="true" className="flex items-center whitespace-nowrap font-bold uppercase tracking-tight" style={{ gap: "4cqw", fontSize: "10cqw", color: "#f8f8f8" }}>
            <Icon size="26cqw" strokeWidth={1.9} color={accent} />
            <span>{key === "arts" ? "Fine & " : "Media "}
              <span style={{ color: accent }}>{key === "arts" ? "Arts" : "Club"}</span>
            </span>
          </span>
        ) : (
          <Image src={url} alt="" fill sizes="260px" className="object-contain p-2 mix-blend-multiply" />
        )}
      </span>
    </span>
  );
}
