import { ProjectList } from "./ProjectList";
import { projectTitles } from "@/components/clubs/ClubProjects";
import { selection } from "../selection";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getClubs } from "@/lib/db-data";
import { currentStudent, digest } from "../account";
import { logout, membership } from "../actions";
import { ClubWordmark } from "@/components/clubs/ClubWordmark";

export const metadata = {
  title: "Student dashboard",
  robots: { index: false },
};
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ club?: string }>;
}) {
  const destination = selection((await searchParams).club);
  const student = await currentStudent();
  if (!student) redirect(destination.login);
  const clubs = await getClubs();
  const selected = clubs.find((c) => c.slug === destination.club?.slug);
  const joined = clubs.filter((c) => student.clubs.includes(c.slug));
  return (
    <section className="bg-[#090d16] px-5 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-linear-to-r from-blue-900 to-indigo-950 p-8">
          <div className="min-w-0 wrap-anywhere">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-blue-200">
              Student dashboard
            </p>
            <h1 className="my-3 text-4xl font-bold text-white">
              Welcome, {student.name}
            </h1>
            <p>{student._id}</p>
            <Link
              className="mt-3 inline-block text-sm text-blue-100 underline"
              href="/student/password"
            >
              Change password
            </Link>
          </div>
          <form action={logout}>
            <button className="cursor-pointer rounded-full border border-white/50 px-5 py-3">
              Sign out
            </button>
          </form>
        </div>
        {selected && (
          <aside
            aria-label="Selected club"
            className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-blue-400/40 bg-blue-950/50 p-6"
          >
            <div className="max-w-xl">
              <p className="text-xs font-bold tracking-widest text-blue-200 uppercase">
                Selected club
              </p>
              <h2 className="my-2 text-2xl font-bold text-white">
                {selected.name}
              </h2>
              <p className="text-slate-300">{selected.shortDescription}</p>
            </div>
            {student.clubs.includes(selected.slug) ? (
              <p className="font-bold text-emerald-300">Already a member</p>
            ) : (
              <form action={membership.bind(null, selected.slug, true)}>
                <button className="cursor-pointer rounded-full bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-500">
                  Join {selected.name}
                </button>
              </form>
            )}
            <Link
              className="text-sm text-blue-200 underline"
              href="/student/dashboard"
            >
              Dismiss
            </Link>
          </aside>
        )}
        {[joined, clubs.filter((c) => !student.clubs.includes(c.slug))].map(
          (group, index) => (
            <div key={index}>
              <h2 className="mt-10 mb-5 text-2xl font-bold text-white">
                {index ? "Explore clubs" : "My clubs"} · {group.length}
              </h2>
              {!group.length && (
                <p className="text-slate-300">
                  {index
                    ? "You’ve joined all available clubs."
                    : "Join a club below to see it here."}
                </p>
              )}
              <div className="grid gap-5 md:grid-cols-2">
                {group.map((c) => (
                  <article
                    key={c.slug}
                    className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-[#141b29] p-6"
                  >
                    <div className="h-16 w-40">
                      <ClubWordmark
                        name={c.name}
                        url={c.logoUrl}
                        href={c.slug}
                      />
                    </div>
                    <h3 className="text-xl font-bold text-white">{c.name}</h3>
                    <p className="grow text-slate-300">{c.shortDescription}</p>
                    {!index && projectTitles(c.slug).length > 0 && (
                      <ProjectList
                        clubId={c.slug}
                        titles={projectTitles(c.slug)}
                        done={projectTitles(c.slug).filter((title) =>
                          student.completedProjects?.includes(
                            c.slug + ":" + title,
                          ),
                        )}
                        storageKey={
                          "tecra-projects-" +
                          digest(JSON.stringify([student._id, c.slug]))
                        }
                      />
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Link className="text-blue-200" href={"/clubs/" + c.slug}>
                        View club ↗
                      </Link>
                      <form action={membership.bind(null, c.slug, !!index)}>
                        <button
                          className={
                            "cursor-pointer rounded-full px-5 py-3 font-bold " +
                            (index
                              ? "bg-blue-600 hover:bg-blue-500"
                              : "border border-white/40")
                          }
                        >
                          {index ? "Join club" : "Leave club"}
                        </button>
                      </form>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ),
        )}
        <Link
          href="/events"
          className="mt-10 inline-block font-bold text-blue-200"
        >
          Department events ↗
        </Link>
      </div>
    </section>
  );
}
