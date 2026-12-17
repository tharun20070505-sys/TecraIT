"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { siteSettings } from "@/data/site";

type Settings = { settings?: { tneaCode?: string; officePhone?: string; brochurePdfUrl?: string } };
let pendingCode: Promise<Settings | null> | undefined;

export function readSettings() {
  // Share only concurrent reads so a later navigation picks up admin edits.
  pendingCode ??= fetch("/api/admin/settings", { cache: "no-store" })
    .then((response) => response.ok ? response.json() : null)
    .catch(() => null)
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
    readSettings().then((data) => {
      const value = data?.settings?.tneaCode;
      if (active && value) setCode(value);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  return code;
}
