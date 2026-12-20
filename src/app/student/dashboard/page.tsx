import { redirect } from "next/navigation";
import Link from "next/link";
import TechnicalClubs from "@/components/clubs/TechnicalClubs";
import { database, student, progressKey } from "@/lib/student";
import { tracks } from "../../learn/tracks";
import { courses } from "../../learn/courses";
import { logout } from "../actions";
import s from "../student.module.css";
export default async function Dashboard() {
  const user = await student();
  if (!user) redirect("/student/login");
  const db = await database(),
    studentId = user._id.toString();
  const plans = [tracks, courses].map((list, k) =>
    list.map((c, i) => ({
      key: progressKey(studentId, !!k, i),
      title: c.title,
      total: c.steps.length,
      i,
    })),
  );
  const [records, members] = await Promise.all([
    db
      .collection<{ _id: string; step: number }>("learning_progress")
      .find({ _id: { $in: plans.flat().map((x) => x.key) } })
      .toArray(),
    db.collection("club_memberships").find({ studentId }).toArray(),
  ]);
  const status = (id: string) =>
    members.find((m) => m.clubId === id)?.status ?? "Not joined";
  return (
    <>
      <div className={s.head}>
        <div>
          <strong>TECRA IT · Student Dashboard</strong>
          <h1>Welcome, {user.name}</h1>
          {user.roll} ·{" "}
          {user.verified ? "Verified student" : "Awaiting staff verification"}
        </div>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </div>
      <TechnicalClubs
        statuses={{
          "aesthetic-ai-club": status("aesthetic-ai-club"),
          technexus: status("technexus"),
        }}
      />
      {plans.map((list, k) => (
        <section key={k}>
          <h2>{k ? "Original courses" : "Global Skill Academy"}</h2>
          <div className={s.grid}>
            {list.map((c) => {
              const step = records.find((r) => r._id === c.key)?.step ?? 0;
              return (
                <article key={c.key}>
                  <h3>{c.title}</h3>
                  <progress aria-label={c.title} max={c.total} value={step} />
                  <p>
                    {step} of {c.total} steps passed
                  </p>
                  <Link
                    href={(k ? "/learn/original" : "/learn") + "?course=" + c.i}
                  >
                    {step === c.total ? "Review" : step ? "Resume" : "Start"}{" "}
                    course →
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <p>
        Only work completed while signed in appears here. Earlier guest records
        remain separate.
      </p>
    </>
  );
}
