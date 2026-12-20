"use client";
import { useState } from "react";
export default function OpenPortal({
  origin,
  path,
  name,
}: {
  origin: string;
  path: string;
  name: string;
}) {
  const [error, setError] = useState(false);
  async function open() {
    try {
      const res = await fetch("/student/sso", { method: "POST" });
      if (!res.ok) throw Error();
      const { ticket } = await res.json();
      const form = document.createElement("form");
      form.method = "post";
      form.action = origin + "/sso";
      for (const [key, value] of Object.entries({ ticket, path })) {
        const field = document.createElement("input");
        field.type = "hidden";
        field.name = key;
        field.value = value;
        form.append(field);
      }
      document.body.append(form);
      form.submit();
      form.remove();
    } catch {
      setError(true);
    }
  }
  return (
    <>
      <button
        type="button"
        aria-label={"Open Club Portal for " + name}
        onClick={open}
      >
        Open Club Portal
      </button>
      {error && (
        <p role="alert">Check your student verification and sign in again.</p>
      )}
    </>
  );
}
