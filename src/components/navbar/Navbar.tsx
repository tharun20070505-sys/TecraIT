"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, Mail, House, GraduationCap, Download, Search } from "lucide-react";
import { defaultNavItems } from "@/data/navItems";
import { clubsData } from "@/data/clubs";
import { WordReelStrip } from "./WordReelStrip";
import dynamic from "next/dynamic";
import { usePublicSettings } from "@/components/common/useTneaCode";
import "./reference-header.css";
import type { Club, DbNavItem } from "@/types";

const NavDrawer = dynamic(() => import("./NavDrawer").then((module) => module.NavDrawer));

interface NavbarProps {
  clubs?: Club[];
  notices?: never[];
  upcomingEvents?: never[];
}

// ─── Nav item fetch with clubs fallback ───────────────────────────────────────
function useNavItems(clubs: Club[]): DbNavItem[] {
  const [items, setItems] = useState<DbNavItem[]>(defaultNavItems);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/nav-items")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.items?.length) setItems(d.items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const activeClubs = clubs.length > 0 ? clubs : clubsData;

  return items.map((item) => {
    if (item.href === "/student-life" && item.type === "dropdown") {
      const children = [...(item.children ?? [])];
      for (const link of defaultNavItems.find(n => n.href === "/student-life")?.children ?? []) {
        if (["/quiz", "/learn"].includes(link.href) && !children.some(child => child.href === link.href)) children.push(link);
      }
      return {...item, children};
    }
    if (item.href === "/about" && item.type === "dropdown" && !item.children?.some(child => child.href === "/curriculum")) {
      return {...item, children: [...(item.children ?? []), {label:"IT Curriculum", href:"/curriculum", order:6, visible:true}]};
    }
    if (item.type === "auto" && item.autoSource === "clubs") {
      return {
        ...item,
        children: activeClubs.map((c, i) => ({
          label: c.name,
          href: `/clubs/${c.slug}`,
          order: i + 1,
          visible: true,
        })),
      };
    }
    return item;
  });
}

const DropdownPanel = dynamic(() => import("./DropdownPanel"));

// ─── Nav Link Component ───────────────────────────────────────────────────────
function NavLink({
  item,
  isActive,
  isOpen,
  alignRight,
  condensed,
  clubs,
  onToggle,
  onClose,
}: {
  item: DbNavItem;
  isActive: boolean;
  isOpen: boolean;
  alignRight?: boolean;
  condensed?: boolean;
  clubs: Club[];
  onToggle: () => void;
  onClose: () => void;
}) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fontSize = condensed ? "clamp(12px, 0.9vw, 13.5px)" : "clamp(12.5px, 0.95vw, 14px)";

  const hasDropdown =
    (item.type === "dropdown" || item.type === "auto") &&
    item.children.filter((c) => c.visible).length > 0;

  const labelStyle: React.CSSProperties = {
    fontFamily: "var(--font-heading)",
    fontWeight: 600,
    fontSize,
    color: isActive ? "#ff969b" : isOpen ? "#ffffff" : "rgba(255,255,255,0.92)",
    textDecoration: "none",
    letterSpacing: "0.01em",
    position: "relative",
    padding: condensed ? "4px 2px" : "6px 2px",
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    borderTop: "none",
    borderLeft: "none",
    borderRight: "none",
    borderBottom: "2px solid transparent",
    transition: "color var(--motion-duration-hover) var(--motion-ease)",
    whiteSpace: "nowrap",
  };

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (hasDropdown && !isOpen) onToggle();
  };

  const handleMouseLeave = () => {
    if (hasDropdown) {
      timeoutRef.current = setTimeout(onClose, 250);
    }
  };

  if (!hasDropdown) {
    return (
      <Link prefetch={false}
        href={item.href}
        className={`nav-hover-underline${isActive ? " nav-active" : ""}`}
        style={labelStyle}
        onMouseEnter={(e) => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          (e.currentTarget as HTMLElement).style.color = "#ffffff";
        }}
        onMouseLeave={(e) => {
          if (!isActive) (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.92)";
        }}
      >
        {item.href === "/" && <House size={18} />}<span>{item.label}</span>
      </Link>
    );
  }

  return (
    <div
      style={{ position: "relative" }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggle();
        }}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={`${isOpen ? "Close" : "Open"} ${item.label} menu`}
        className={`nav-hover-underline${isActive || isOpen ? " nav-active" : ""}`}
        style={{
          ...labelStyle,
          background: "none",
          cursor: "pointer",
        }}
      >
        <span>{item.label}</span>
        <ChevronDown
          style={{
            width: "12px",
            height: "12px",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 200ms ease",
            color: isOpen ? "#ff9857" : "rgba(255,255,255,0.75)",
          }}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <DropdownPanel
          item={item}
          alignRight={alignRight}
          onClose={onClose}
          clubs={clubs}
        />
      )}
    </div>
  );
}

// ─── Main Navbar Component ────────────────────────────────────────────────────
export function Navbar({ clubs = [] }: NavbarProps) {
  const pathname = usePathname();
  const navItems = useNavItems(clubs);
  const { tneaCode, office, brochure } = usePublicSettings();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const navRef = useRef<HTMLElement>(null);


  // Keep the desktop hero aligned with the bottom of the first viewport.
  useEffect(() => {
    const header = navRef.current;
    if (!header || pathname !== "/" || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      root.style.setProperty("--tecra-header-height", Math.round(height) + "px");
    });
    observer.observe(header, { box: "border-box" });
    return () => {
      observer.disconnect();
      root.style.removeProperty("--tecra-header-height");
    };
  }, [pathname]);

  // Close dropdown on route change
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setSearchOpen(false);
    setOpenDropdown(null);
    setDrawerOpen(false);
  }

  // Close dropdown on outside click or escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpenDropdown(null); setSearchOpen(false); }
    };
    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
    };
  }, []);

  // Admin routes do not show public department navbar
  if (pathname?.startsWith("/admin")) return null;

  const phone = office.phone;
  const brochureUrl = brochure || "/docs/brochure.pdf";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : !!pathname?.startsWith(href);

  const handleToggle = (id: string) =>
    setOpenDropdown((curr) => (curr === id ? null : id));
  const handleClose = () => setOpenDropdown(null);

  const visibleItems = navItems.filter((n) => n.visible).sort((a, b) => a.order - b.order);

  const results = !searchOpen ? [] : visibleItems.flatMap(item => [item, ...item.children.filter(child => child.visible)])
    .filter(item => typeof item.label === "string" && typeof item.href === "string" && item.label.toLowerCase().includes(query.trim().toLowerCase()));

  return <>
    <header ref={navRef} className="tecra-head" data-home={pathname === "/"}>
      <div className="tecra-tools">
        <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}><Phone /><span>{phone}</span></a>
        <a href={`mailto:${office.email}`}><Mail /><span>{office.email}</span></a>
        <a href="https://rathinam.global/"><Image src="/favicon.ico" alt="" width={18} height={18} unoptimized />Rathinam Home</a>
        <a href="https://portal.rathinam.in/"><GraduationCap />Student Portal</a>
        <span>NAAC A+</span><span>NBA</span>
        {tneaCode && tneaCode !== "2738" && <span>TNEA {tneaCode}</span>}
      </div>
      <Link href="/" className="tecra-brand">
        <span className="tecra-college-identity">
          <svg className="tecra-college-symbol" viewBox="0 0 160 133" role="img" aria-label="Rathinam. Celebrate life.">
            <image href="/images/logos/rathinam-navbar-latest.webp" width="160" height="133" />
          </svg>
          <svg className="tecra-college-name" viewBox="535 160 1595 390" role="img" aria-label="Rathinam Institute of Technology – Athipalayam">
            <image href="/images/logos/rathinam-transparent.png" width="2160" height="720" />
          </svg>
        </span>
        <Image loading="eager" fetchPriority="low" sizes="(max-width: 507px) 15vw, 100px" className="tecra-accreditation" width={342} height={210} src="/images/logos/naac-grade-a-plus.png" alt="NAAC A+ accredited" />
        <Image loading="eager" fetchPriority="low" sizes="(max-width: 507px) 15vw, 100px" className="tecra-accreditation" width={333} height={210} src="/images/logos/nba-accreditation.webp" alt="NBA accreditation" />
        <Image loading="eager" fetchPriority="low" sizes="(max-width: 484px) 9.5vw, 66px" width={220} height={220} className="tecra-emblem" src="/images/logos/tecra-dragon-phoenix.webp"
          alt="TECRA" />
        <span className="tecra-dept"><strong>TECRA</strong><br />Department of Information Technology</span>
      </Link>
      <nav className="tecra-pill" aria-label="Department navigation">
        <button className="tecra-mobile" aria-haspopup="dialog" aria-expanded={drawerOpen} onClick={() => { setSearchOpen(false); setDrawerOpen(true); }}><Menu /> Menu</button>
        {visibleItems.map((item, index) => <div className="tecra-desktop" key={item.id}>
          <NavLink item={item} isActive={isActive(item.href)} isOpen={openDropdown === item.id}
            alignRight={index >= visibleItems.length - 3} clubs={clubs}
            onToggle={() => handleToggle(item.id)} onClose={handleClose} />
        </div>)}
        <a className="tecra-download" aria-label="Download Brochure" href={brochureUrl} download><Download /><span>Download</span> Brochure</a>
        <button aria-label="Search site navigation" aria-expanded={searchOpen} onClick={() => {setSearchOpen(!searchOpen); setQuery(""); handleClose();}}><Search /></button>
        {searchOpen && <div className="tecra-search">
          <input autoFocus aria-label="Search pages" placeholder="Search pages" value={query} onChange={e => setQuery(e.target.value)} />
          {results.map((item, i) => <Link key={i} href={item.href} onClick={() => setSearchOpen(false)}>{item.label}</Link>)}
          {!results.length && <p>No matching pages</p>}
        </div>}
      </nav>
      <div className="tecra-strip"><WordReelStrip fullWidth /></div>
    </header>
    {drawerOpen && (
      <NavDrawer isOpen onClose={() => setDrawerOpen(false)} clubs={clubs} navItems={visibleItems} />
    )}
  </>;
}
