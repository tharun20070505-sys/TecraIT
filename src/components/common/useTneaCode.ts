"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { siteSettings } from "@/data/site";

let pendingCode: Promise<string | undefined> | undefined;

function readCode() {
  // Share only concurrent reads so a later navigation picks up admin edits.
  pendingCode ??= fetch("/api/admin/settings", { cache: "no-store" })
    .then((response) => response.ok ? response.json() : null)
    .then((data) => data?.settings?.tneaCode as string | undefined)
    .catch(() => undefined)
    .finally(() => {
      pendingCode = undefined;
    });
  return pendingCode;
}

export function useTneaCode() {
  const pathname = usePathname();
  const [code, setCode] = useState(siteSettings.tneaCode ?? "");

  useEffect(() => {
    let active = true;
    readCode().then((value) => {
      if (active && value) setCode(value);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  return code;
}
