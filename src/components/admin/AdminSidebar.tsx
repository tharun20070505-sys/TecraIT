"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { createContext, useEffect, useRef } from "react";
import { LayoutDashboard, Users, Calendar, Bell, Images, Inbox, Activity, Settings,
  ExternalLink, X, Navigation, Film, Award, BookOpen, type LucideIcon } from "lucide-react";

export const OpenMenu = createContext<() => void>(() => {});
const groups: [string, [string, string, LucideIcon][]][] = [
  ["Workspace", [["", "Overview", LayoutDashboard], ["messages", "Inquiries", Inbox], ["students","Students",Users]]],
  ["Content", [["faculty", "Faculty", Users], ["events", "Events", Calendar],
    ["notices", "Notices", Bell], ["gallery", "Gallery", Images], ["clubs", "Clubs", BookOpen]]],
  ["Website", [["navbar", "Navigation", Navigation], ["logo-reel", "Logo reel", Film],
    ["it-association", "Association logo", Award], ["settings", "Site settings", Settings],
    ["system-health", "Database status", Activity]]],
];

export function AdminSidebar({ open, close }: { open: boolean; close: () => void }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (open) el?.showModal();
    else el?.close();
  }, [open]);
  const links = <div className="portal-links">
    <div className="portal-brand">
      <Image src="/favicon.ico" unoptimized alt="" width={38} height={38}/>
      <div><strong>TECRA</strong><small>IT administration</small></div>
      <button className="lg:hidden ml-auto" aria-label="Close menu" onClick={close}><X/></button>
    </div>
    <nav aria-label="Administration">
      {groups.map(([label, items]) => <div key={label}>
        <h2>{label}</h2>
        {items.map(([slug, name, Icon]) => {
          const href = slug ? "/admin/" + slug : "/admin";
          return <Link key={href} href={href} onClick={close}
            aria-current={path === href || (slug && path.startsWith(href + "/")) ? "page" : undefined}>
            <Icon size={17}/>{name}
          </Link>;
        })}
      </div>)}
    </nav>
    <Link href="/" target="_blank" rel="noopener"><ExternalLink size={16}/>View website</Link>
  </div>;
  return <>
    <aside className="hidden lg:block fixed inset-y-0 left-0 w-64">{links}</aside>
    <dialog ref={dialog} aria-label="Admin menu" onClose={close} className="portal-drawer">{links}</dialog>
  </>;
}
