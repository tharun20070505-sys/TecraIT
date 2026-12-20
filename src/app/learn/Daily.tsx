import Listen from "@/components/Listen";
import { useEffect, useState } from "react";
import type { Course } from "./Academy";
import { review } from "./review";
import s from "./study.module.css";

const activities = [
  "Define the key terms and sketch a plan for the assignment.",
  "Find a worked example and explain each step aloud.",
  "Recreate the example without looking at your notes.",
  "Change one input or assumption and predict the outcome.",
  "Make a first draft of the assignment.",
  "Try a second approach and compare the results.",
  "Find a difficult case and correct one weakness.",
  "Explain your solution to a classmate and collect feedback.",
  "Revise the assignment and check it against your plan.",
  "Present your finished work and record what you would improve.",
];

export default function Daily({
  course,
  index,
}: {
  course: Course;
  index: number;
}) {
  const key = "tecra-daily-v1-" + index;
  const [day, select] = useState(0);
  const [done, save] = useState<number[]>([]);
  const [answers, answer] = useState<number[]>([]);
  const [warning, warn] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored = JSON.parse(localStorage.getItem(key) ?? "[]");
        if (Array.isArray(stored)) {
          save(stored);
          const next = Array.from({ length: 120 }, (_, i) => i).find(
            (i) => !stored.includes(i),
          );
          select(next ?? 119);
        }
      } catch {
        warn(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);
  function go(n: number) {
    select(n);
    answer([]);
  }
  const mod = Math.floor(day / 10),
    month = Math.floor(day / 30),
    phase = day % 10;
  const unit = course.steps[mod],
    cards = review[index][mod];
  const questions = [phase % 3, (phase + 1 + (Math.floor(phase / 3) % 2)) % 3];
  const reverse = phase % 2;
  const options = (i: number) =>
    [0, 1, 2].map((j) => (j + day * 2 + i * 2 + 1) % 3);
  const passed = questions.every((q, i) => answers[i] === q);
  function choose(i: number, n: number) {
    const next = answers.slice();
    next[i] = n;
    answer(next);
    if (questions.every((q, j) => next[j] === q) && !done.includes(day)) {
      const updated = [...done, day];
      save(updated);
      try {
        localStorage.setItem(key, JSON.stringify(updated));
      } catch {
        warn(true);
      }
    }
  }
  return (
    <section className={s.daily} aria-label="Daily practice">
      <small>
        {done.length} / 120 days passed ·{" "}
        {warning ? "Storage unavailable" : "Saved in this browser"}
      </small>
      <h2>{course.title}</h2>
      <div className={s.months}>
        {[0, 1, 2, 3].map((m) => (
          <button key={m} aria-pressed={month === m} onClick={() => go(m * 30)}>
            Month {m + 1}
          </button>
        ))}
      </div>
      <select
        aria-label="Study day"
        value={day}
        onChange={(e) => go(Number(e.target.value))}
      >
        {Array.from({ length: 30 }, (_, i) => month * 30 + i).map((d) => (
          <option key={d} value={d}>
            {done.includes(d) ? "✓ " : ""}Day {d + 1} ·{" "}
            {course.steps[Math.floor(d / 10)].title}
          </option>
        ))}
      </select>
      <Listen
        key={day}
        label="Listen to lesson"
        text={[
          unit.title,
          unit.text,
          ...cards,
          unit.practice,
          activities[phase],
        ].join(". ")}
      />
      <small>20 min · Study</small>
      <p>{unit.text}</p>
      <details key={day}>
        <summary>Review key terms</summary>
        {[0, 2, 4].map((i) => (
          <p key={i}>
            <b>{cards[i]}</b> — {cards[i + 1]}
          </p>
        ))}
      </details>
      <small>35 min · Practice</small>
      <p>
        {unit.practice} {activities[phase]}
      </p>
      <small>5 min · Quick test</small>
      {questions.map((q, i) => (
        <fieldset key={day + "-" + i}>
          <legend>
            {i + 1}. {cards[q * 2 + 1 - reverse]}
          </legend>
          <Listen
            label="Listen to question"
            text={[
              cards[q * 2 + 1 - reverse],
              ...options(i).map((n) => cards[n * 2 + reverse]),
            ].join(". ")}
          />
          {options(i).map((n) => (
            <button
              key={n}
              aria-pressed={answers[i] === n}
              onClick={() => choose(i, n)}
            >
              {cards[n * 2 + reverse]}
            </button>
          ))}
          <div role="status">
            {answers[i] !== undefined &&
              (answers[i] === q
                ? "Correct!"
                : "Review the key terms and try again.")}
          </div>
        </fieldset>
      ))}
      <div className={s.toolbar}>
        <button disabled={!day} onClick={() => go(day - 1)}>
          ← Previous
        </button>
        <b role="status">
          {done.length === 120
            ? "Course practice complete"
            : passed
              ? "2/2 · Day passed"
              : ""}
        </b>
        {day < 119 ? (
          <button className={s.primary} onClick={() => go(day + 1)}>
            Next day →
          </button>
        ) : (
          <a href="#workspace">Assessments →</a>
        )}
      </div>
    </section>
  );
}
