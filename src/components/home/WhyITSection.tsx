import type { WhyItCard } from "@/types";
import { AcademicSection } from "./AcademicSection";
import s from "./Academics.module.css";
import Image from "next/image";
import { Code2, ChartColumn, Database, ShieldCheck, Cloud, Cpu } from "lucide-react";
import type { CSSProperties } from "react";
const icons = [Code2, ChartColumn, Database, ShieldCheck, Cloud, Cpu];
export function WhyITSection({ cards }: { cards: WhyItCard[] }) {
  return (
    <AcademicSection heading="why-it-heading">
      <p className={s.eye}>Department Pillars</p>
      <h2 id="why-it-heading">
        Why Information Technology at Rathinam Institute of Technology?
      </h2>
      <p className={s.intro}>
        Explore six areas of IT through practical work, from writing your first
        service to connecting sensors and deploying applications.
      </p>
      <div className={s.split}>
        <figure className={s.photo}>
          <Image
            fill
            src="/images/pathways/computing.webp"
            alt="Illustration of a modern computing lab with student workstations"
            sizes="(min-width:1000px) 40vw,100vw"
          />
          <figcaption>
            <span>Hands-On Labs</span>
            <p>
              Test your code, compare models and connect hardware in the lab.
            </p>
          </figcaption>
        </figure>
        <div className={s.pillars}>
          {cards.map((c, i) => { const Icon = icons[i % icons.length]; return (
            <article className={s.tile} key={c.id} style={{ "--tile-index": i } as CSSProperties}>
              <Icon size={25} aria-hidden="true" />
              <span className={s.number}>{String(i + 1).padStart(2, "0")}</span>
              <h3>{c.title}</h3>
              <p>{c.description}</p>
            </article>
          ); })}
        </div>
      </div>
    </AcademicSection>
  );
}
