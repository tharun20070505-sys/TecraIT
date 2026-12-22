import Link from "next/link";
import { redirect } from "next/navigation";
import { currentStudent } from "../account";
import { changePassword } from "../actions";
export const metadata = { title: "Change password", robots: { index: false } };
const errors: Record<string, string> = {
  length: "Passwords must be 12–128 characters long.",
  wrong: "The current password is incorrect.",
  same: "Choose a different password.",
  mismatch: "The new passwords don’t match.",
  limit: "Too many attempts. Try again in ten minutes.",
  service: "Couldn’t confirm the change. Try signing in again.",
};
export default async function Password({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const student = await currentStudent();
  if (!student) redirect("/student");
  const { error } = await searchParams;
  return (
    <section className="bg-[#090d16] px-5 py-12 text-white">
      <div className="mx-auto max-w-lg rounded-3xl border border-white/15 bg-[#141b29] p-7 md:p-10">
        <Link href="/student/dashboard" className="text-sm text-blue-200">
          ← Student dashboard
        </Link>
        <h1 className="mt-6 text-3xl font-bold text-white">Change password</h1>
        <p className="mt-2 break-all text-slate-300">{student._id}</p>
        <form action={changePassword} className="mt-7 grid gap-5 text-sm">
          <input
            type="hidden"
            name="username"
            autoComplete="username"
            value={student._id}
          />
          {Object.entries({
            current: "Current password",
            next: "New password",
            confirm: "Confirm new password",
          }).map(([name, label]) => (
            <label key={name} className="font-semibold">
              {label}
              <input
                name={name}
                type="password"
                required
                minLength={12}
                maxLength={128}
                autoComplete={
                  name === "current" ? "current-password" : "new-password"
                }
                className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-950 px-4 py-3 text-white"
              />
            </label>
          ))}
          <p className="text-slate-300">
            Use 12–128 characters. You’ll sign in again with your new password.
          </p>
          {error && Object.hasOwn(errors, error) && (
            <p role="alert" className="text-red-300">
              {errors[error]}
            </p>
          )}
          <button className="cursor-pointer rounded-xl bg-blue-600 p-4 font-bold hover:bg-blue-500">
            Save password and sign out
          </button>
        </form>
      </div>
    </section>
  );
}
