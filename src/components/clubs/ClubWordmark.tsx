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
  const accent = key === "arts" ? "#006655" : "#173f9c";
  return (
    <span role="img" aria-label={name + " logo"} className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl" style={{ background: "#fff" }}>
      <span className="relative flex h-[90%] w-[90%] max-w-[260px] items-center justify-center" style={{ containerType: "inline-size" }}>
        {key === "arts" || key === "media" ? (
          <span aria-hidden="true" className="flex items-center whitespace-nowrap font-bold uppercase tracking-tight" style={{ gap: "4cqw", fontSize: "10cqw", color: "#101826" }}>
            <Icon size="26cqw" strokeWidth={1.9} color={accent} />
            <span>{key === "arts" ? "Fine & " : "Media "}
              <span style={{ color: accent }}>{key === "arts" ? "Arts" : "Club"}</span>
            </span>
          </span>
        ) : (
          <Image src={url} alt="" fill sizes="260px" className="object-contain" />
        )}
      </span>
    </span>
  );
}
