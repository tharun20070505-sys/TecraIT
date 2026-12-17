import type { WhyItCard } from "@/types";
import { AcademicSection } from "./AcademicSection";
import s from "./Academics.module.css";
import frames from "./Frames.module.css";
import Image from "next/image";
import {
  Layers,
  BrainCircuit,
  Database,
  ShieldCheck,
  Cloud,
  Cpu,
} from "lucide-react";

const icons = [Layers, BrainCircuit, Database, ShieldCheck, Cloud, Cpu];

export function WhyITSection({ cards }: { cards: WhyItCard[] }) {
  return (
    <AcademicSection heading="why-it-heading">
      <p className={s.eye}>Department of Information Technology</p>
      <h2 id="why-it-heading">What you’ll learn at Rathinam</h2>
      <p className={s.intro}>
        Explore the core areas of IT through practical work, from writing your
        first service to connecting sensors and deploying applications.
      </p>
      <div className={s.split}>
        <figure className={`${s.photo} ${frames.figure}`}>
          <div className={frames.star}>
            <Image
              fill
              unoptimized
              src="/images/pathways/computing.webp"
              alt="Illustration of a modern computing lab with student workstations"
              sizes="(min-width:1000px) 40vw,100vw"
            />
          </div>
          <figcaption>
            <span>Hands-On Labs</span>
            <p>
              Test your code, compare models and connect hardware in the lab.
            </p>
          </figcaption>
        </figure>
        <div className={s.pillars}>
          {cards.map((c, i) => {
            const Icon = icons[i] ?? Layers;
            return (
              <article className={s.tile} key={c.id}>
                <span className={s.number}>
                  <Icon size={22} aria-hidden />
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{c.title}</h3>
                <p>{c.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </AcademicSection>
  );
}
