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

import Reading from "./Reading";
import Link from "next/link";

type Course = {
  title: string;
  tag: string;
  summary: string;
  tools?: string;
  capstone?: string;
  readings: { title: string; source: Reference }[];

  steps: {
    title: string;
    period?: string;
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
export default function Academy({
  courses,
  account,
  initial,
  original,
}: {
  courses: Course[];
  account?: { name: string; roll: string };
  initial: number;
  original: boolean;
}) {
  const [course, pick] = useState(initial);
  const [name, setName] = useState(account?.name ?? "");
  const [number, setNumber] = useState(account?.roll ?? "");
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
        { name, number, course, original, account: !!account },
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
      <div className={s.banner}>
        <small>TECRA · Student learning</small>
        <Link href="/student/dashboard">Student Dashboard →</Link>
        <h1>Learning Centre</h1>
        <p>
          {original
            ? "Original edition · Resume your six lessons, tests or certificate."
            : "TECRA Global Skill Academy · Six tracks, each with 12 two-week modules, a knowledge test and a practical test."}
        </p>
        {!state && (
          <div className={s.links}>
            <Link href={original ? "/learn" : "/learn/original"}>
              {original
                ? "Open the 24-week syllabus"
                : "Previous progress and certificates"}
            </Link>
            <Link href="/learn/career-guide">
              Career Guide <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        )}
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
      {!original && (
        <section className={s.reading} aria-label="Track syllabus">
          <small>Proposed supplementary curriculum · 70% practical</small>
          <h2>{current.title}</h2>
          <p>{current.tools}</p>
          <details key={course}>
            <summary>View all 12 modules and practical assignments</summary>
            <ol>
              {current.steps.slice(0, 12).map((t) => (
                <li key={t.title}>
                  <small>{t.period}</small>
                  <b>{t.title}</b>
                  <p>{t.text}</p>
                  <strong>Practical</strong> {t.practice}
                </li>
              ))}
            </ol>
          </details>
          <p>
            <b>Capstone</b> · {current.capstone}
          </p>
          <details>
            <summary>Assessment plan and progress reviews</summary>
            <p>
              Start with a skills check. Complete a lab or recording every two
              weeks and review feedback monthly. Use public, synthetic or
              consented data. The parallel schedule includes three weekly
              project hours for a total of 26 hours across all tracks.
            </p>
            <p>
              By week 8, demonstrate a mini-project independently. By week 16,
              explain your choices and correct errors. By week 24, demonstrate
              your tested capstone and answer questions.
            </p>
            <p>
              Proposed department rubric out of 100 · Practical work and
              capstone 40 · Subject assessment 20 · Reasoning 15 · Communication
              15 · Concepts 10.
            </p>
            <p>
              Online completion requires 12 module checks, 4/5 on the knowledge
              test and 3/3 on the practical test. The online certificate records
              these checks only. Projects and recordings need separate review.
              Department credit and certification require approval.
            </p>
          </details>
        </section>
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
          {current.readings.map(({ title, source }) => (
            <li key={title}>
              <b>{title}</b>
              <br />
              <Reading source={source} />
            </li>
          ))}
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
              {account ? (
                "Your progress is saved to your account."
              ) : (
                <>
                  Use the same name and university number to continue on any
                  device. Anyone with both details can access your progress. Use
                  your certificate spelling.
                </>
              )}
            </p>
            <div className={s.fields}>
              <label>
                Full name
                <input
                  autoComplete="off"
                  readOnly={!!account}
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
                  readOnly={!!account}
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
              browser.{" "}
              {!account && (
                <>
                  We store a coded identifier and progress, without your name or
                  university number.
                </>
              )}
            </p>
            <details>
              <summary>View online assessment steps</summary>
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
                  setName(account?.name ?? "");
                  setNumber(account?.roll ?? "");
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
                    {stage.period && <small>{stage.period}</small>}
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
                          {view === current.steps.length - 1
                            ? "Instructions"
                            : "Try it yourself"}{" "}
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
                            : view < current.steps.length - 2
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
                          {original ? "Six lesson checks" : "12 module checks"}{" "}
                          · Knowledge test · Practical test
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
    </div>
  );
}
