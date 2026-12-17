"use client";

import { useContext, useState } from "react";
import { Menu, LogOut } from "lucide-react";
import { OpenMenu } from "./AdminSidebar";

export function AdminHeader({ title }: { title: string }) {
  const open = useContext(OpenMenu);
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw Error();
      window.location.replace("/admin/login");
    } catch {
      setBusy(false);
      window.alert("Sign out failed. Please retry.");
    }
  }
  return <header className="portal-bar">
    <button onClick={open} aria-label="Open sidebar" className="lg:hidden"><Menu size={21}/></button>
    <h1>{title}</h1>
    <button className="portal-action" onClick={logout} disabled={busy} aria-label="Sign out">
      <LogOut size={16}/><span className="hidden sm:inline">{busy ? "Signing out…" : "Sign out"}</span>
    </button>
  </header>;
}
