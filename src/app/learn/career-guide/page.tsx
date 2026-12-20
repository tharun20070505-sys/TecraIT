import Link from "next/link";
import Reading from "../Reading";
import s from "../study.module.css";

export const metadata = {
  title: "Career Guide | Résumé and LinkedIn",
  description:
    "Build a student résumé and update your LinkedIn profile with projects, skills and course certificates.",
};

export default function CareerGuide() {
  return (
    <div className={s.root}>
      <Link href="/learn">← Learning Partner</Link>
      <h1>Career Guide</h1>
      <p>
        Prepare your résumé and LinkedIn profile for internships and placements.
      </p>
      <div className={s.guides}>
        <div className={s.panel} id="resume">
          <small>Career guide · 01</small>
          <h2>Build your résumé</h2>
          <Reading
            source={{
              publisher: "National Careers Service",
              title: "How to write a CV",
              url: "https://nationalcareers.service.gov.uk/careers-advice/cv-sections",
            }}
          />
          <ol>
            <li>
              Start with your name, professional email, phone, city and links to
              LinkedIn and GitHub. Keep your university number private.
            </li>
            <li>
              Use a single column with headings for education, skills, projects,
              experience and certificates. Include your degree and expected
              graduation year.
            </li>
            <li>
              Match the job description with skills you can demonstrate. Group
              languages separately from frameworks and tools.
            </li>
            <li>
              Give each project a link and two bullets describing what you
              built, how you tested it and a result you measured.
            </li>
            <li>
              List the exact course title, TECRA Learning Partner and completion
              month. Proofread and export a searchable one-page PDF.
            </li>
          </ol>
          <p>
            Example project bullet · Built a Python classifier using 150 Iris
            samples and evaluated predictions on 30 held-out examples.
          </p>
        </div>
        <div className={s.panel} id="linkedin">
          <small>Career guide · 02</small>
          <h2>Update LinkedIn</h2>
          <Reading
            source={{
              publisher: "LinkedIn Help",
              title: "Create a good LinkedIn profile",
              url: "https://www.linkedin.com/help/linkedin/answer/a554351",
            }}
          />
          <ol>
            <li>
              Open{" "}
              <a
                href="https://www.linkedin.com/in/me/"
                target="_blank"
                rel="noreferrer"
              >
                your profile ↗
              </a>
              . Edit the introduction to add a clear photo, location and
              headline describing the role you want.
            </li>
            <li>
              In About, write three short paragraphs covering what you study, a
              project you completed and what you want to learn next.
            </li>
            <li>
              Add your college and degree under Education. Add a project
              repository or demo to Featured and check that visitors can open
              it.
            </li>
            <li>
              Choose Add profile section → Recommended → Licenses &amp;
              certifications. Enter the course title, TECRA Learning Partner and
              completion date. Leave credential ID and URL blank.
            </li>
            <li>
              Add relevant skills, review public visibility and post a short
              project walkthrough without private identifiers.
            </li>
          </ol>
          <p>
            Example headline · B.Tech IT student | JavaScript and Java |
            Building accessible web applications
          </p>
        </div>
      </div>
    </div>
  );
}
