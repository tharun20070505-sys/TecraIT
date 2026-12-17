import type { ProgramOverview } from "@/types";
import { AcademicSection } from "./AcademicSection";
import s from "./Academics.module.css";
import frames from "./Frames.module.css";
import Image from "next/image";
import Link from "next/link";
const values: Record<string, string> = {
  "Degree Conferred": "B.Tech Information Technology",
  "Curriculum Standard": "Regulations 2024 • CBCS",
  "Programme Duration": "4 Years • 8 Semesters",
  "Total Degree Credits": "161 credits (programme summary)",
};
export function ProgramOverviewSection({
  overview,
}: {
  overview: ProgramOverview;
}) {
  return (
    <AcademicSection heading="program-overview">
      <p className={s.eye}>Undergraduate programme</p>
      <h2 id="program-overview">{overview.title}</h2>
      <p className={s.intro}>{overview.description}</p>
      <div className={s.split}>
        <div className={s.spec}>
          <h3>Degree at a glance</h3>
          <p>Affiliated to Anna University, Chennai</p>
          <dl>
            {overview.details.map((d) => (
              <div key={d.label}>
                <dt>{d.label}</dt>
                <dd>{values[d.label] ?? d.value}</dd>
              </div>
            ))}
          </dl>
          <p className={s.note}>
            The semester tables total 165 credits. Confirm the graduation
            requirement with the department.
          </p>
          <Link className={s.link} href="/curriculum">
            Explore the curriculum →
          </Link>
        </div>
        <figure className={`${s.photo} ${frames.figure}`}>
          <div className={frames.cell}>
            <Image
              fill
              unoptimized
              src="/images/pathways/rit-campus.webp"
              alt="Colour-edited view of the Rathinam Institute of Technology campus entrance and academic building"
              sizes="(min-width:1000px) 40vw,100vw"
            />
          </div>
          <figcaption>
            <span>8 semesters</span>
            <p>
              Four years of coursework, laboratory practice and project work.
            </p>
          </figcaption>
        </figure>
      </div>
    </AcademicSection>
  );
}
