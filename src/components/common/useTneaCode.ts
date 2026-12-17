"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { siteSettings } from "@/data/site";

type Settings = { settings?: { tneaCode?: string; officePhone?: string; officeHours?: string; officeAddress?: string; officeEmail?: string; brochurePdfUrl?: string } };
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

export function usePublicSettings() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<Settings["settings"]>();

  useEffect(() => {
    let active = true;
    readSettings().then((data) => {
      if (active && data?.settings) setSettings(data.settings);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  const office = siteSettings.departmentOffice;
  return {
    tneaCode: settings?.tneaCode ?? siteSettings.tneaCode ?? "",
    brochure: settings?.brochurePdfUrl ?? siteSettings.brochurePdfUrl,
    office: {
      ...office,
      email: settings?.officeEmail || office.email,
      address: settings?.officeAddress || office.address,
      phone: settings?.officePhone || office.phone,
      officeHours: settings?.officeHours || office.officeHours,
    },
  };
}

export function useTneaCode() {
  return usePublicSettings().tneaCode;
}
