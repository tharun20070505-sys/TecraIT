import Link from "next/link";
import { login, register } from "./actions";
import s from "./student.module.css";
export default function Auth({
  create,
  error,
}: {
  create: boolean;
  error: boolean;
}) {
  const domain = process.env.STUDENT_EMAIL_DOMAIN;
  if (!domain || process.env.STUDENT_PORTAL_ENABLED !== "true")
    return (
      <p>
        Student sign-in is awaiting activation.{" "}
        <Link href="/learn">Open the Learning Centre</Link>
      </p>
    );
  return (
    <div className={s.auth}>
      <strong>TECRA IT · Student Portal</strong>
      <h1>{create ? "Create your account" : "Student sign-in"}</h1>
      {error && (
        <p role="alert">
          Unable to continue. Check your details or try again later.
        </p>
      )}
      <form action={create ? register : login}>
        {create && (
          <>
            <label>
              Full name
              <input required name="name" autoComplete="name" maxLength={80} />
            </label>
            <label>
              University number
              <input required name="roll" minLength={4} maxLength={32} />
            </label>
          </>
        )}
        <label>
          College email (@{domain})
          <input type="email" name="email" required autoComplete="username" />
        </label>
        <label>
          Password {create ? "· 12 characters minimum" : ""}
          <input
            name="password"
            type="password"
            autoComplete={create ? "new-password" : "current-password"}
            minLength={12}
            maxLength={128}
            required
          />
        </label>
        {create && (
          <p>
            Use a new password. Staff will check your details before you can
            apply for clubs.
          </p>
        )}
        <button>{create ? "Register" : "Sign in"}</button>
      </form>
      <p>
        <Link href={create ? "/student/login" : "/student/register"}>
          {create ? "Already registered? Sign in" : "Create a student account"}
        </Link>
      </p>
    </div>
  );
}
