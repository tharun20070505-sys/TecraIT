"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { AcademicSection } from "../home/AcademicSection";
import s from "../home/Academics.module.css";

const examples = [
  {
    country: "India",
    university: "Rathinam Institute of Technology",
    topic: "AI in the IT curriculum",
    overview:
      "Semester IV includes Artificial Intelligence and Machine Learning (24CS3491), a four-credit course with three weekly lecture periods and two practical periods.",
    project:
      "Build a help desk that sorts student questions by topic. Ask an AI assistant to suggest categories, then check its choices with a faculty mentor.",
    question:
      "The AI is uncertain about a student’s question. What should happen next?",
    choices: ["Send it for human review", "Accept the top guess automatically"],
    correct: 0,
    explanation:
      "A person can check ambiguous requests and correct the category before the question reaches the wrong team.",
    url: "/curriculum",
    link: "Browse all eight semesters",
  },
  {
    country: "USA",
    university: "MIT",
    topic: "AI and decision making",
    overview:
      "MIT’s Artificial Intelligence and Decision Making degree connects computational models with decisions and their consequences.",
    project:
      "Train a model to predict demand for campus buses. Compare its predictions with actual passenger counts.",
    question: "Which data gives a fairer test of the model?",
    choices: [
      "The same trips used for training",
      "Trips the model has never seen",
    ],
    correct: 1,
    explanation:
      "Unseen trips test whether the model can handle new situations instead of repeating its training examples.",
    url: "https://catalog.mit.edu/degree-charts/artifical-intelligence-decision-making-course-6-4/",
    link: "View MIT degree requirements",
  },
  {
    country: "Switzerland",
    university: "ETH Zurich",
    topic: "Algorithms and programming",
    overview:
      "The first year of computer science at ETH Zurich builds foundations in mathematics, programming and algorithms.",
    project:
      "Ask an AI assistant for two ways to search a sorted library catalogue. Count the comparisons made by each algorithm.",
    question: "Which method halves the remaining search area at each step?",
    choices: ["Binary search", "Linear search"],
    correct: 0,
    explanation:
      "Binary search checks the middle item and uses the sorted order to discard half of the remaining items.",
    url: "https://inf.ethz.ch/studies/bachelor.html",
    link: "View ETH Zurich programme",
  },
  {
    country: "Singapore",
    university: "National University of Singapore",
    topic: "Software engineering",
    overview:
      "NUS Computing offers software engineering as a computer science focus area. Explore how testing makes a system more reliable.",
    project:
      "Build a timetable planner. Have an AI assistant suggest test cases, then check how it handles two classes booked in the same room.",
    question: "What should you test before releasing a fix?",
    choices: [
      "Only the two conflicting classes",
      "Both conflicting and valid bookings",
    ],
    correct: 1,
    explanation:
      "A regression test should show that the fix prevents conflicts while still allowing valid bookings.",
    url: "https://www.comp.nus.edu.sg/programmes/ug/focus/",
    link: "View NUS focus areas",
  },
];

const years = [
  [
    "Sem 1–2",
    "Programming foundations",
    "Learn C and Python alongside engineering mathematics.",
  ],
  [
    "Sem 3–4",
    "Core computing",
    "Study data structures, operating systems, databases and machine learning.",
  ],
  [
    "Sem 5–6",
    "Applied IT",
    "Build full-stack applications and explore networking and distributed computing.",
  ],
  [
    "Sem 7–8",
    "Industry and projects",
    "Complete the summer internship and both phases of project work.",
  ],
];
const layers = [
  [47, 96, 145],
  [22, 71, 120, 169],
  [22, 71, 120, 169],
  [71, 120],
];
function Network() {
  return (
    <svg className={s.network} viewBox="0 0 320 192" aria-hidden="true">
      {layers
        .slice(1)
        .map((to, i) =>
          layers[i].map((y) =>
            to.map((end) => (
              <line
                key={i + "-" + y + "-" + end}
                x1={22 + i * 92}
                x2={114 + i * 92}
                y1={y}
                y2={end}
              />
            )),
          ),
        )}
      {layers.map((layer, i) =>
        layer.map((y, j) => (
          <g
            key={i + "-" + j}
            transform={"translate(" + (22 + i * 92) + " " + y + ")"}
          >
            <circle r="11" style={{ animationDelay: -(i + j) * 0.35 + "s" }} />
            <circle r="4" />
          </g>
        )),
      )}
    </svg>
  );
}
export function CurriculumLab() {
  const [selected, select] = useState(0);
  const [answer, respond] = useState<number | null>(null);
  const [open, toggle] = useState(false);
  const item = examples[selected];
  const correct = answer === item.correct;
  return (
    <AcademicSection id="curriculum-lab" heading="lab-title">
      <p className={s.eye}>Global perspectives • B.Tech IT</p>
      <h2 id="lab-title">IT curriculum and international course examples</h2>
      <p className={s.intro}>
        Compare Rathinam’s 2024 IT curriculum with examples from three
        universities abroad. Pick a country, try a project and check your
        understanding.
      </p>
      <div role="group" aria-label="Choose a country" className={s.tabs}>
        {examples.map(({ country }, i) => (
          <button
            key={country}
            type="button"
            aria-pressed={i === selected}
            aria-controls="course-example"
            onClick={() => {
              if (i !== selected) {
                select(i);
                respond(null);
              }
            }}
          >
            {country}
          </button>
        ))}
      </div>
      <div id="course-example" className={s.course} key={item.country}>
        <div className={s.copper}>
          <span className={s.code}>
            {selected === 0 ? "24CS3491 • Sem IV" : item.university}
          </span>
          <Network />
          <h2>{item.topic}</h2>
          {selected === 0 ? (
            <button
              type="button"
              className={s.link}
              aria-expanded={open}
              aria-controls="semester-summary"
              onClick={() => toggle(!open)}
            >
              {open ? "Hide semester summary" : "Browse all eight semesters"}{" "}
              {open ? <ChevronDown size={17} /> : <ArrowRight size={17} />}
            </button>
          ) : (
            <a className={s.link} href={item.url}>
              {item.link} ↗
            </a>
          )}
        </div>
        <div className={s.lesson}>
          <p className={s.eye}>{item.university}</p>
          <p>{item.overview}</p>
          <div className={s.project}>
            <strong>Try this project</strong>
            <p>{item.project}</p>
          </div>
          <div role="group" aria-labelledby="quiz-question">
            <p className={s.eye}>Quick check</p>
            <h3 id="quiz-question">{item.question}</h3>
            <div className={s.answers}>
              {item.choices.map((choice, i) => (
                <button
                  key={choice}
                  type="button"
                  aria-pressed={answer === i}
                  data-result={
                    answer === i ? (correct ? "yes" : "no") : undefined
                  }
                  onClick={() => respond(i)}
                >
                  <span>{i ? "B" : "A"}</span>
                  {choice}
                </button>
              ))}
            </div>
            <div role="status">
              {answer !== null && (
                <p className={s.feedback} data-result={correct ? "yes" : "no"}>
                  {correct ? "Correct. " : "Try again. "}
                  {item.explanation}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <div id="semester-summary" hidden={!open || selected !== 0}>
        <div className={s.four}>
          {years.map(([sem, title, copy]) => (
            <article key={sem} className={s.tile}>
              <span className={s.eye}>{sem}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <Link className={s.link} href="/curriculum">
          View courses, credits and electives <ArrowRight size={16} />
        </Link>
      </div>
    </AcademicSection>
  );
}
