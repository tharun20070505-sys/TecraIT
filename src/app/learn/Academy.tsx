"use client";
import { useState } from "react";
import Image from "next/image";
import {
  BrainCircuit,
  Braces,
  Coffee,
  Calculator,
  MessagesSquare,
  Headphones,
  ArrowRight,
  Award,
} from "lucide-react";
import Listen from "./Listen";
import { progress } from "./actions";
import s from "./study.module.css";

import type { Reference } from "./references";

function Reading({ source }: { source: Reference }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      {source.publisher} · {source.title} ↗
    </a>
  );
}
type Course = {
  title: string;
  tag: string;
  summary: string;

  steps: {
    title: string;
    text: string;
    sample: string;
    reference: Reference | null;
    practice: string;
    tasks: { prompt: string; choices: string[] }[];
    pass: number;
  }[];
};
const icons = [
  BrainCircuit,
  Braces,
  Coffee,
  Calculator,
  MessagesSquare,
  Headphones,
];
type Session = {
  step: number;
  completed?: string;
  key: string;
  feedback: string[];
};
export default function Academy({ courses }: { courses: Course[] }) {
  const [course, pick] = useState(0);
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [state, setState] = useState<Session>();
  const [view, open] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const current = courses[course],
    stage = current.steps[view];
  const complete = state?.step === current.steps.length;
  function focus() {
    requestAnimationFrame(() => document.getElementById("workspace")?.focus());
  }
  function change(i: number, value: string) {
    const next = answers.slice();
    next[i] = value;
    setAnswers(next);
    try {
      localStorage.setItem(
        "draft-" + state!.key + "-" + view,
        JSON.stringify(next),
      );
    } catch {
      notify("Draft storage is disabled. Submit this step before leaving.");
    }
  }
  async function sync() {
    setBusy(true);
    notify("");
    try {
      const result = await progress(
        { name, number, course },
        state ? { step: view, answers } : undefined,
      );
      if ("error" in result) {
        notify(result.error!);
        return;
      }
      const moved = result.step !== state?.step;
      if (moved) {
        let next: string[] = [];
        try {
          if (state) localStorage.removeItem("draft-" + state.key + "-" + view);
          const saved = JSON.parse(
            localStorage.getItem("draft-" + result.key + "-" + result.step) ??
              "[]",
          );
          if (Array.isArray(saved))
            next = saved.map((x) => (typeof x === "string" ? x : ""));
        } catch {}
        setAnswers(next);
        open(result.step);
      }
      setState(moved ? { ...result, feedback: [] } : result);
      if (state && result.feedback.length) {
        const score = result.feedback.filter((x) => !x).length;
        notify(
          score +
            " / " +
            result.feedback.length +
            (moved
              ? " correct. Step passed and saved."
              : " correct. Review the hints and try again."),
        );
      }
      focus();
    } catch {
      notify("Connection interrupted. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={s.root}>
      <small>TECRA · Student learning</small>
      <h1>Learning Centre</h1>
      <p>
        Learn at your own pace. Complete six lesson checks, a final test and a
        practical test to earn a personalised certificate.
      </p>
      <div className={s.links}>
        <a href="#resume">Résumé guide</a>
        <a href="#linkedin">LinkedIn guide</a>
      </div>
      {!state && (
        <div className={s.catalog}>
          {courses.map((c, i) => {
            const Icon = icons[i];
            return (
              <button
                disabled={busy}
                key={c.title}
                type="button"
                aria-pressed={course === i}
                onClick={() => {
                  pick(i);
                  notify("");
                }}
              >
                <Icon size={32} />
                <small>{c.tag}</small>
                <h2>{c.title}</h2>
                <p>{c.summary}</p>
                <strong>
                  {course === i ? "Selected" : "Choose course"}{" "}
                  <ArrowRight size={17} />
                </strong>
              </button>
            );
          })}
        </div>
      )}
      <details className={s.reading} id="resources">
        <summary>Study resources · {current.title}</summary>
        <p>
          Open the original publisher’s site in a new tab. TECRA writes its own
          lessons and assessments. Each publisher retains rights to its
          materials and sets its own reuse terms. These links do not imply
          endorsement or certification.
        </p>
        <ol>
          {current.steps.map(
            (t) =>
              t.reference && (
                <li key={t.title}>
                  <b>{t.title}</b>
                  <br />
                  <Reading source={t.reference} />
                </li>
              ),
          )}
        </ol>
      </details>
      <div id="workspace" tabIndex={-1} className={s.workspace}>
        {!state ? (
          <form
            className={s.panel}
            onSubmit={(e) => {
              e.preventDefault();
              sync();
            }}
          >
            <h2>Start or resume · {current.title}</h2>
            <p>
              Use the same name and university number to continue on any device.
              Anyone with both details can access your progress. Use your
              certificate spelling.
            </p>
            <div className={s.fields}>
              <label>
                Full name
                <input
                  autoComplete="off"
                  required
                  maxLength={80}
                  disabled={busy}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                University number
                <input
                  autoComplete="off"
                  required
                  minLength={4}
                  maxLength={32}
                  disabled={busy}
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                />
              </label>
              <button disabled={busy} className={s.primary}>
                {busy ? "Checking…" : "Start or resume"}
              </button>
            </div>
            <p role="status">{message}</p>
            <p>
              Passed steps sync automatically. Unsubmitted answers stay in this
              browser. We store a coded identifier and progress, without your
              name or university number.
            </p>
            <details>
              <summary>Preview the syllabus</summary>
              <ol>
                {current.steps.map((t) => (
                  <li key={t.title}>{t.title}</li>
                ))}
              </ol>
            </details>
          </form>
        ) : (
          <>
            <div className={s.toolbar}>
              <h2>{current.title}</h2>
              <button
                className={s.alt}
                disabled={busy}
                onClick={() => {
                  setState(undefined);
                  setAnswers([]);
                  setName("");
                  setNumber("");
                  notify("");
                  open(0);
                }}
              >
                Switch course or learner
              </button>
            </div>
            <div className={s.layout}>
              <div className={s.side}>
                <small>
                  {state.step} / {current.steps.length} passed
                </small>
                <progress max={current.steps.length} value={state.step} />
                {current.steps.map((t, i) => (
                  <button
                    type="button"
                    key={t.title}
                    disabled={i > state.step || busy}
                    aria-pressed={view === i}
                    onClick={() => {
                      open(i);
                      notify("");
                      focus();
                    }}
                  >
                    {i < state.step ? "✓" : i + 1} · {t.title}
                  </button>
                ))}
                {complete && (
                  <button
                    onClick={() => {
                      open(state.step);
                      focus();
                    }}
                  >
                    View certificate
                  </button>
                )}
                <a
                  href="#resources"
                  onClick={() =>
                    document
                      .querySelector<HTMLDetailsElement>("#resources")
                      ?.setAttribute("open", "")
                  }
                >
                  All course references ↑
                </a>
              </div>
              <div className={s.panel}>
                <p role="status">{message}</p>
                {stage ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sync();
                    }}
                  >
                    <small>
                      Step {view + 1} of {current.steps.length}
                    </small>
                    <h2>{stage.title}</h2>
                    <p>{stage.text}</p>
                    {stage.reference && (
                      <div className={s.source}>
                        <small>Further reading</small>
                        <Reading source={stage.reference} />
                      </div>
                    )}
                    {stage.sample && (
                      <pre>
                        <code>{stage.sample}</code>
                      </pre>
                    )}
                    {current.title === "American English Communication" &&
                      stage.sample && <Listen key={view} text={stage.sample} />}
                    {stage.practice && (
                      <p>
                        <b>
                          {view === 7 ? "Instructions" : "Try it yourself"}{" "}
                          ·{" "}
                        </b>
                        {stage.practice}
                      </p>
                    )}
                    {view === state.step ? (
                      <>
                        {stage.tasks.map((task, i) => (
                          <fieldset key={view + "-" + i} disabled={busy}>
                            <legend>{task.prompt}</legend>
                            {task.choices.length ? (
                              task.choices.map((c) => (
                                <label key={c}>
                                  <input
                                    type="radio"
                                    name={"answer" + i}
                                    checked={answers[i] === c}
                                    onChange={() => change(i, c)}
                                  />
                                  {c}
                                </label>
                              ))
                            ) : (
                              <input
                                type="text"
                                aria-label={task.prompt}
                                value={answers[i] ?? ""}
                                maxLength={80}
                                autoCapitalize="none"
                                spellCheck={false}
                                onChange={(e) => change(i, e.target.value)}
                              />
                            )}
                            {state.feedback[i] && (
                              <p>Hint · {state.feedback[i]}</p>
                            )}
                          </fieldset>
                        ))}
                        <button
                          className={s.primary}
                          disabled={
                            busy ||
                            !stage.tasks.every((_, i) => answers[i]?.trim())
                          }
                        >
                          {busy
                            ? "Checking…"
                            : view < 6
                              ? "Check and continue"
                              : "Submit test"}
                        </button>
                      </>
                    ) : (
                      <button
                        className={s.alt}
                        type="button"
                        onClick={() => {
                          open(state.step);
                          focus();
                        }}
                      >
                        {complete ? "View certificate" : "Resume current step"}
                      </button>
                    )}
                  </form>
                ) : (
                  complete &&
                  state.completed && (
                    <>
                      <div className={s.certificate}>
                        <Image
                          src="/images/logos/rathinam-navbar-latest.webp"
                          width={88}
                          height={73}
                          alt="Rathinam"
                          unoptimized
                        />
                        <div>TECRA · Department of Information Technology</div>
                        <h2>Certificate of Completion</h2>
                        <p>Presented to</p>
                        <h3>{name.trim()}</h3>
                        <p>for completing the self-paced course</p>
                        <h2>{current.title}</h2>
                        <p>
                          Six lesson checks · Knowledge test · Practical test
                        </p>
                        <b>
                          {new Date(state.completed).toLocaleDateString(
                            "en-IN",
                            { dateStyle: "long", timeZone: "Asia/Kolkata" },
                          )}
                        </b>
                        <p>
                          TECRA Learning Centre · Self-reported identity ·
                          Non-credit course
                        </p>
                      </div>
                      <button
                        className={s.primary}
                        onClick={() => window.print()}
                      >
                        <Award size={18} /> Print or save as PDF
                      </button>
                    </>
                  )
                )}
              </div>
            </div>
          </>
        )}
      </div>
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
              List the exact course title, TECRA Learning Centre and completion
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
              certifications. Enter the course title, TECRA Learning Centre and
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
