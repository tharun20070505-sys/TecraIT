import OpenPortal from "./OpenPortal";
import Image from "next/image";
import styles from "./TechnicalClubs.module.css";

const choices = [
  [
    "aesthetic-ai-club",
    "aesthetic-ai",
    "Aesthetic AI Club",
    "aesthetic-ai-logo",
    "AI, Machine Learning and Data Science",
  ],
  [
    "technexus",
    "tech-nexus",
    "Tech Nexus Club",
    "technexus-brand",
    "Programming, Development, Cloud and DevOps",
  ],
] as const;
type Status = "Pending" | "Approved" | "Declined" | "Not joined";
type Props = { statuses: Partial<Record<(typeof choices)[number][0], Status>> };

export default function TechnicalClubs({ statuses }: Props) {
  const raw = process.env.NEXT_PUBLIC_CLUB_PORTAL_URL;
  const url =
    raw &&
    URL.canParse(raw) &&
    raw.startsWith("https://") &&
    new URL(raw).origin === raw
      ? raw
      : null;
  return (
    <section aria-labelledby="technical-clubs">
      <h2 id="technical-clubs">Technical Clubs</h2>
      <div className={styles.cards}>
        {choices.map(([id, path, name, image, focus]) => (
          <article key={id}>
            <Image
              src={"/images/clubs/" + image + ".webp"}
              width={220}
              height={110}
              alt=""
            />
            <h3>{name}</h3>
            <p>{focus}</p>
            <p>Membership · {statuses[id] ?? "Unavailable"}</p>
            {url ? (
              <OpenPortal origin={url} path={path} name={name} />
            ) : (
              <p>Club portal awaiting deployment</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
