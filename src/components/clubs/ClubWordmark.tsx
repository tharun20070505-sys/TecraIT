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
  return (
    <span role="img" aria-label={name + " logo"} className="relative flex h-full w-full items-center justify-center" style={{ containerType: "inline-size" }}>
      {key === "tech" || !key ? (
        <Image src={url} alt="" fill sizes="180px" className="object-contain" />
      ) : (
        <span aria-hidden="true" className="flex items-center whitespace-nowrap font-bold uppercase tracking-tight" style={{ gap: "3cqw", fontSize: "9cqw", color: "#111827" }}>
          {key === "ai" ? (
            <span className="relative block overflow-hidden" style={{ width: "26cqw", height: "30cqw" }}>
              <Image src="/images/clubs/aesthetic-ai-logo.webp" alt="" width={240} height={179}
                className="absolute max-w-none" style={{ width: "63cqw", height: "auto", left: "-17.5cqw", top: "-5.5cqw", filter: "url(#aesthetic-ink)" }} />
            </span>
          ) : (
            <Icon size="29cqw" strokeWidth={1.8} color={key === "arts" ? "#087d70" : "#254cb4"} />
          )}
          <span>{key === "ai" ? "Aesthetic" : key === "arts" ? "Fine & " : "Media "}
            <span style={{ color: key === "media" ? "#254cb4" : "#08765b" }}>{key === "ai" ? " AI" : key === "arts" ? "Arts" : "Club"}</span>
          </span>
        </span>
      )}
    </span>
  );
}
