"use client";
import Listen, { VoicePicker } from "@/components/Listen";
import { useEffect, useState } from "react";
import { Trophy, Terminal, Braces, FileCheck, CodeXml } from "lucide-react";
import { loadBoard, submit } from "./actions";
import type { Board, Test, Result } from "./questions";
import s from "./zone.module.css";

const icons = [Terminal, CodeXml, Braces, FileCheck];
export default function Zone({
  day,
  activities,
}: {
  day: number;
  activities: Test[];
}) {
  const [mode, setMode] = useState(0);
  return (
    <div className={s.zone}>
      <small>TECRA · Student life</small>
      <h1>Technical Quiz Zone</h1>
      <VoicePicker />
      <p>
        Complete today’s Python challenge, practise programming or assess your
        IT fundamentals.
      </p>
      <div className={s.modes} role="group" aria-label="Choose an activity">
        {activities.map(({ title, items }, i) => {
          const Icon = icons[i];
          return (
            <button
              type="button"
              key={title}
              aria-pressed={mode === i}
              onClick={() => setMode(i)}
            >
              <Icon size={22} />
              <strong>{title}</strong>
              {items.length} {i ? "questions" : "coding tasks"}
            </button>
          );
        })}
      </div>
      <Round key={mode} mode={mode} day={day} test={activities[mode]} />
    </div>
  );
}
function Round({ mode, day, test }: { mode: number; day: number; test: Test }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [board, setBoard] = useState<Board>();
  const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const total = test.items.length;
  const done = test.items.filter((_, i) => answers[i]?.trim()).length;
  useEffect(() => {
    let active = true;
    loadBoard(mode, day)
      .then((data) => {
        if (active) setBoard(data);
      })
      .catch(() => {
        if (active) setBoard({ offline: true, rows: [], me: "" });
      });
    return () => {
      active = false;
    };
  }, [mode, day]);
  function change(i: number, value: string) {
    const next = answers.slice();
    next[i] = value;
    setAnswers(next);
  }
  function top() {
    document.getElementById("round")?.focus();
  }
  return (
    <div className={s.layout}>
      <form
        id="round"
        tabIndex={-1}
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || done !== total || result) return;
          setBusy(true);
          setMessage("");
          try {
            const data = await submit({ mode, day, answers, publish });
            if (!data) {
              setMessage(
                "A new challenge is ready. Reload the page to start it.",
              );
              return;
            }
            setResult(data);
            if (data.board) {
              setBoard(data.board);
              setMessage(
                data.board.offline
                  ? "Score not saved. The leaderboard is unavailable."
                  : "Best score saved for " + data.board.me + ".",
              );
            }
            top();
          } catch {
            setMessage("Could not check your answers. Please try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <small>
          {mode === 0
            ? "Python · Resets at midnight IST"
            : "Self-paced practice"}
        </small>
        <h2>{test.title}</h2>
        <div role="status">
          {result ? (
            <h3>
              Score · {result.score} / {total}
            </h3>
          ) : (
            <p>
              {done} of {total} answered
            </p>
          )}
          {message && <p>{message}</p>}
        </div>
        <progress value={done} max={total} />
        {test.items.map(({ prompt, code, choices }, i) => {
          const feedback = result?.review[i];
          const correct = feedback?.answer === answers[i]?.trim();
          return (
            <fieldset key={i} disabled={busy || !!result}>
              <legend>
                {i + 1}. {prompt}
              </legend>
              <Listen
                label="Listen to question"
                text={[prompt, code?.replace(/_{2,}/g, " blank "), ...choices]
                  .filter(Boolean)
                  .join(". ")}
              />
              {code && (
                <pre>
                  <code>{code}</code>
                </pre>
              )}
              {choices.length ? (
                choices.map((c) => (
                  <label key={c}>
                    <input
                      type="radio"
                      name={"q" + i}
                      checked={answers[i] === c}
                      onChange={() => change(i, c)}
                    />
                    {c}
                  </label>
                ))
              ) : (
                <input
                  aria-label={"Missing code " + (i + 1)}
                  type="text"
                  spellCheck={false}
                  autoCapitalize="none"
                  maxLength={100}
                  placeholder="Type the missing code"
                  value={answers[i] ?? ""}
                  onChange={(e) => change(i, e.target.value)}
                />
              )}
              {feedback && (
                <p className={s.feedback} data-correct={correct}>
                  <b>{correct ? "Correct" : "Answer · " + feedback.answer}</b> —{" "}
                  {feedback.why}
                </p>
              )}
            </fieldset>
          );
        })}
        {result ? (
          <button
            key="retry"
            className={s.action}
            type="button"
            onClick={() => {
              setResult(null);
              setAnswers([]);
              setMessage("");
              top();
            }}
          >
            Try again
          </button>
        ) : (
          <>
            <label>
              <input
                type="checkbox"
                disabled={busy}
                checked={publish}
                onChange={(e) => setPublish(e.target.checked)}
              />
              Share my best score under a generated nickname for this browser
            </label>
            <button
              key="submit"
              className={s.action}
              disabled={busy || done !== total}
            >
              {busy ? "Checking…" : "Check answers"}
            </button>
          </>
        )}
      </form>
      <aside>
        <Trophy color="#ffbb68" />
        <h2>Leaderboard</h2>
        <p>
          {mode === 0 ? "Today’s top 10" : "All-time top 10"} · {test.title}
        </p>
        {!board ? (
          <p>Loading scores…</p>
        ) : board.offline ? (
          <p>Rankings are unavailable. You can still practise.</p>
        ) : (
          <>
            {board.rows.length === 0 && <p>No shared scores yet.</p>}
            {board.rows.map(({ name, score }, i) => (
              <div className={s.rank} key={name}>
                <span>
                  {i + 1}. {name}
                  {name === board.me ? " (you)" : ""}
                </span>
                <b>
                  {score}/{total}
                </b>
              </div>
            ))}
          </>
        )}
        <p>Practice scores only. You can retry after reviewing answers.</p>
      </aside>
    </div>
  );
}
