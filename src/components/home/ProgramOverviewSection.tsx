import type { ProgramOverview } from "@/types";
import { AcademicSection } from "./AcademicSection";
import s from "./Academics.module.css";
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
      <p className={s.eye}>Curriculum and Degree Framework</p>
      <h2 id="program-overview">{overview.title}</h2>
      <p className={s.intro}>{overview.description}</p>
      <div className={s.split}>
        <div className={s.spec}>
          <h3>Undergraduate Degree Specifications</h3>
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
            The semester tables total 165 credits, while the programme summary lists 161. <Link href="/contact" className={s.link}>Contact the department</Link> for the official credit requirement.
          </p>
          <Link className={s.link} href="/curriculum">
            View semester courses, credits and electives →
          </Link>
        </div>
        <figure className={s.photo}>
          <Image
            fill
            unoptimized
            src="/images/pathways/library.webp"
            alt="Illustration of a wood-panelled university library and study hall"
            sizes="(min-width:1000px) 40vw,100vw"
          />
          <figcaption>
            <span>161 Credits</span>
            <p>
              Four years of coursework, laboratory practice and project work.
            </p>
          </figcaption>
        </figure>
      </div>
    </AcademicSection>
  );
}
