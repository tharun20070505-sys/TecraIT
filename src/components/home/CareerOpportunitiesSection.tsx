"use client";

import { useState } from "react";
import frames from "./Frames.module.css";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { tracks } from "./tracks";
import s from "./Pathways.module.css";

export function CareerOpportunitiesSection() {
  const [index, select] = useState(0);
  const active = tracks[index];
  return (
    <div role="region" className={s.section} aria-labelledby="career-paths">
      <div className={s.inner}>
        <div className={s.head}>
          <div>
            <p className={s.label}>Careers in IT</p>
            <h2 id="career-paths">Explore career paths</h2>
          </div>
          <p className={s.summary}>
            Choose a career track to see the roles, tools and IT student club
            that can help you get started.
          </p>
        </div>
        <div className={s.split}>
          <div className={s.left}>
            <div className={s.options} role="group" aria-label="Career tracks">
              {tracks.map(({ title, project, icon: Icon }, i) => (
                <button
                  type="button"
                  className={s.track}
                  key={title}
                  aria-pressed={index === i}
                  onClick={() => select(i)}
                  aria-controls="career-detail"
                >
                  <span className={s.row}>
                    <span className={s.number}>0{i + 1}</span>
                    {index === i ? <Check size={21} /> : <Icon size={21} />}
                  </span>
                  <strong>{title}</strong>
                  <span>{project}</span>
                </button>
              ))}
            </div>
            <div className={s.detail} id="career-detail" aria-live="polite">
              <div>
                <p className={s.label}>Target Roles &amp; Core Stack</p>
                <p className={s.roles}>{active.roles}</p>
                <p>{active.stack}</p>
              </div>
              <Link className={s.action} href={"/clubs/" + active.slug}>
                Explore {active.name} <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <figure className={`${s.photo} ${frames.figure}`}>
            <div className={frames.career}>
              <Image
                src="/images/pathways/studio.webp"
                alt="Illustration of students working on a robot arm in an engineering studio"
                fill
                sizes="(min-width: 1000px) 40vw, 100vw"
                unoptimized
              />
            </div>
            <figcaption>
              <span className={s.badge}>Project portfolio</span>
              <p>
                Build a project you can demonstrate in a placement interview.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
