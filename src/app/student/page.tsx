import { selection } from "./selection";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authenticate } from "./actions";
import { currentStudent } from "./account";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Student access | TECRA Clubs",
  robots: { index: false },
};
const messages: Record<string, string> = {
  input:
    "Use a valid email address, a password of 12–128 characters and a valid name when registering.",
  taken: "Account already registered. Sign in instead.",
  credentials: "Email or password is incorrect.",
  limit: "Too many attempts. Wait ten minutes and try again.",
  service:
    "Student accounts are temporarily unavailable. Please try again later.",
};
export default async function Student({
  searchParams,
}: {
  searchParams: Promise<{
    changed?: string;
    club?: string;
    register?: string;
    error?: string;
  }>;
}) {
  const query = await searchParams;
  const destination = selection(query.club);
  if (await currentStudent()) redirect(destination.dashboard);
  const register = query.register === "1";
  const field =
    "mt-2 w-full rounded-xl border border-slate-600 bg-slate-950 px-4 py-3 text-white";
  return (
    <section className="bg-[#090d16] px-5 py-16 text-white">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#141b29] md:grid-cols-2">
        <div className="relative isolate overflow-hidden bg-linear-to-br from-blue-700 to-indigo-950 p-8 md:p-12">
          <p className="text-xs font-bold tracking-[.2em]">
            TECRA / STUDENT LIFE
          </p>
          <h1 className="mt-10 text-5xl font-bold tracking-tight text-white">
            {destination.club?.name ?? "Club portal"}
          </h1>
          <p className="mt-4 max-w-xs text-blue-100">
            {destination.club
              ? "Continue to your dashboard to confirm your membership."
              : "Explore student clubs and manage your memberships in one place."}
          </p>
          <Link className="mt-8 inline-flex gap-2 font-bold" href="/clubs">
            Browse clubs <ArrowRight />
          </Link>
          <svg
            className="absolute -right-24 -bottom-48 -z-10 hidden w-[120%] md:block"
            viewBox="0 0 500 500"
            aria-hidden="true"
          >
            {Array.from({ length: 38 }, (_, i) => (
              <ellipse
                key={i}
                cx="250"
                cy="250"
                rx="225"
                ry="95"
                transform={`rotate(${i * 4} 250 250)`}
                fill="none"
                stroke="#99edff"
                opacity=".55"
              />
            ))}
          </svg>
        </div>
        <div className="p-7 md:p-12">
          <h2 className="text-3xl font-bold text-white">
            {register ? "Create account" : "Student sign in"}
          </h2>
          {query.changed === "1" && !register && (
            <p className="mt-4 text-emerald-300" role="status">
              Password changed. Sign in with your new password.
            </p>
          )}
          <form
            action={authenticate.bind(
              null,
              register,
              destination.club?.slug ?? "",
            )}
            className="mt-6 grid gap-5 text-sm font-semibold"
          >
            {register && (
              <label>
                Full name
                <input
                  className={field}
                  required
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={70}
                />
              </label>
            )}
            <label>
              Email address (personal or college)
              <input
                className={field}
                required
                name="email"
                type="email"
                autoComplete="username"
                placeholder="name@example.com"
              />
            </label>
            <label>
              Password
              <input
                className={field}
                required
                name="password"
                type="password"
                placeholder="At least 12 characters"
                minLength={12}
                maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
              />
            </label>
            {query.error && Object.hasOwn(messages, query.error) && (
              <p role="alert" className="text-red-300">
                {messages[query.error]}
              </p>
            )}
            <button className="cursor-pointer rounded-xl bg-blue-600 py-4 font-bold hover:bg-blue-500">
              {register ? "Create account" : "Sign in"}
            </button>
          </form>
          <Link
            className="mt-5 block text-sm text-blue-200 underline"
            href={register ? destination.login : destination.register}
          >
            {register
              ? "Already registered? Sign in"
              : "New student? Create account"}
          </Link>
        </div>
      </div>
      <p className="mt-7 text-center text-sm text-slate-300">
        Need help? <a href="mailto:tecrait@sriet.ac.in">tecrait@sriet.ac.in</a>
      </p>
    </section>
  );
}
