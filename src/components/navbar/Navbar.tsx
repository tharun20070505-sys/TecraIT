"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ClubWordmark } from "@/components/clubs/ClubWordmark";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, Mail, House, GraduationCap, Download, Search } from "lucide-react";
import { defaultNavItems } from "@/data/navItems";
import { clubsData } from "@/data/clubs";
import { WordReelStrip } from "./WordReelStrip";
import dynamic from "next/dynamic";
import { usePublicSettings } from "@/components/common/useTneaCode";
import "./reference-header.css";
import "./home-navigation.css";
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

// ─── Dropdown Metadata for Submenus ──────────────────────────────────────────
const ITEM_META: Record<string, { desc: string }> = {
  "/curriculum": { desc: "Semester courses, credits and elective choices" },
  "/about":                       { desc: "Academic profile, history and overview" },
  "/about#vision":                { desc: "Vision, mission and programme goals" },
  "/about#peo-pso":               { desc: "Programme educational objectives and outcomes" },
  "/about#laboratories":          { desc: "Computing labs and research facilities" },
  "/about#advisory-board":        { desc: "Industry and academic advisors" },
  "/student-life/it-association": { desc: "Student body governing technical initiatives" },
  "/learn": { desc: "Programming, aptitude, communication and certificates" },
  "/quiz": { desc: "Daily coding challenges and technical assessments" },
  "/alumni":                      { desc: "Alumni network and graduate stories" },
  "/achievements":                { desc: "Awards, competitions and student laurels" },
  "/placements":                  { desc: "Recruitment records and career statistics" },
  "/campus-life":                 { desc: "Campus culture, hubs and facilities" },
  "/clubs/technexus":             { desc: "Competitive programming and hackathons" },
  "/clubs/aesthetic-ai-club":     { desc: "Machine learning and generative AI" },
  "/clubs/fine-arts-club":        { desc: "Creative arts and visual expression" },
  "/clubs/media-club":            { desc: "Photography, film and digital media" },
};

// ─── Dropdown Panel ───────────────────────────────────────────────────────────
function DropdownPanel({
  item,
  alignRight = false,
  onClose,
  clubs,
}: {
  item: DbNavItem;
  alignRight?: boolean;
  onClose: () => void;
  clubs: Club[];
}) {
  const visible = item.children.filter((c) => c.visible).sort((a, b) => a.order - b.order);
  if (!visible.length) return null;

  return (
    <div
      role="menu"
      style={{
        position: "absolute",
        top: "calc(100% + 6px)",
        ...(alignRight ? { right: 0 } : { left: 0 }),
        minWidth: "290px",
        zIndex: 100,
        background: "#101318",
        border: "1px solid rgba(255,255,255,0.18)",
        borderRadius: "10px",
        boxShadow: "0 20px 50px rgba(24,14,8,0.42), 0 4px 20px rgba(0,0,0,0.5)",
        overflow: "hidden",
      }}
      onClick={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      {/* Category header */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.10)", padding: "10px 16px", background: "rgba(255,255,255,0.03)" }}>
        <Link prefetch={false}
          href={item.href}
          onClick={onClose}
          style={{
            fontSize: "11px",
            fontFamily: "var(--font-heading)",
            fontWeight: 700,
            color: "#ff9857",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#ffffff")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#ff9857")}
        >
          <span>{item.type === "auto" ? "View all clubs" : `${item.label} overview`}</span>
          <span>→</span>
        </Link>
      </div>

      {/* Submenu items */}
      <div style={{ padding: "6px 0" }}>
        {visible.map((child) => {
          const meta      = ITEM_META[child.href];
          const clubMatch = clubs.find((c) => `/clubs/${c.slug}` === child.href);

          const desc      = clubMatch?.shortDescription ?? meta?.desc ?? "";
          const logo      = clubMatch?.logoUrl;

          return (
            <Link prefetch={false}
              key={child.href}
              href={child.href}
              role="menuitem"
              onClick={onClose}
              style={{ textDecoration: "none", display: "block" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "9px 16px",
                  transition: "background 150ms ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: logo ? "86px" : "30px",
                    height: logo ? "48px" : "30px",
                    borderRadius: "6px",
                    background: "rgba(255,255,255,0.10)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: logo ? undefined : "14px",
                    marginTop: "1px",
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.12)",
                  }}
                  aria-hidden="true"
                >
                  {logo ? (
                    <ClubWordmark url={logo} name={clubMatch?.name ?? "Club"} href={child.href} />
                  ) : (
                    "›"
                  )}
                </span>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "13px",
                      fontFamily: "var(--font-heading)",
                      fontWeight: 700,
                      color: "#ffffff",
                      lineHeight: 1.3,
                    }}
                  >
                    {child.label}
                  </div>
                  {desc && (
                    <div
                      style={{
                        fontSize: "11px",
                        fontFamily: "var(--font-body)",
                        color: "rgba(255,255,255,0.86)",
                        lineHeight: 1.35,
                        marginTop: "2px",
                      }}
                    >
                      {desc}
                    </div>
                  )}
                </div>

                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                  style={{ flexShrink: 0, marginTop: "4px", opacity: 0.4 }}
                >
                  <path d="M4 2l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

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
    const measure = () => root.style.setProperty("--tecra-header-height", header.offsetHeight + "px");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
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

  const results = visibleItems.flatMap(item => [item, ...item.children.filter(child => child.visible)])
    .filter(item => typeof item.label === "string" && typeof item.href === "string" && item.label.toLowerCase().includes(query.trim().toLowerCase()));


  if (pathname === "/") {
    const all = visibleItems.flatMap(item => [item, ...item.children.filter(child => child.visible)]);
    const curriculum = {label:"Curriculum", href:"/#curriculum-lab"};
    const lookup = (href: string) => all.find(item => item.href === href);
    const children = (href: string) => visibleItems.find(i => i.href === href)?.children.filter(c => c.visible) ?? [];
    const links = (paths: string[]) => paths.flatMap(path => {
      const item = lookup(path);
      return item ? [<Link key={path} href={path}>{item.label}</Link>] : [];
    });
    const groups = [
      {title:"Academics", entries:[curriculum, ...all.filter(i => ["/learn","/quiz","/about#peo-pso","/about#laboratories"].includes(i.href))]},
      ...[["Student Life","/student-life"],["Clubs","/clubs"],["About","/about"]].flatMap(([title,href]) => {
        const parent = lookup(href);
        if (!parent) return [];
        const entries = children(href);
        return [{title, entries:entries.some(i => i.href === href) ? entries : [parent,...entries]}];
      })
    ];
    const matches = [...all,curriculum].filter((item,index,items) =>
      items.findIndex(i => i.href === item.href) === index && item.label.toLowerCase().includes(query.trim().toLowerCase()));
    const close = () => { handleClose(); setSearchOpen(false); };
    return <header className="th-home" ref={navRef} onClick={e => {
      if (e.target instanceof Element && e.target.closest("a")) close();
    }}>
      <div className="top"><nav className="wrap" aria-label="Quick links">
        {links(["/","/faculty","/alumni","/placements","/achievements","/campus-life"])}
        <a className="gold" href={brochureUrl} download>Download Brochure ↓</a>
      </nav></div>
      <div className="wrap grid">
        <Link href="/" className="identity" aria-label="Rathinam TECRA home">
        <span className="institution"><span className="college">
          <svg className="symbol" viewBox="0 0 160 133" role="img" aria-label="Rathinam. Celebrate life.">
            <image href="/images/logos/rathinam-navbar-latest.webp" width="160" height="133" />
          </svg>
          <svg className="name" viewBox="535 160 1595 390" role="img" aria-label="Rathinam Institute of Technology – Athipalayam">
            <image href="/images/logos/rathinam-transparent.png" width="2160" height="720" />
          </svg>
        </span><span className="accreditations">
        <Image loading="eager" fetchPriority="low" unoptimized className="badge" width={342} height={210} src="/images/logos/naac-grade-a-plus.png" alt="NAAC A+ accredited" />
        <Image loading="eager" fetchPriority="low" unoptimized className="badge" width={333} height={210} src="/images/logos/nba-accreditation.webp" alt="NBA accreditation" />
        </span></span><span className="department-mark"><Image loading="eager" fetchPriority="low" unoptimized width={220} height={220} className="emblem" src="/images/logos/tecra-dragon-phoenix.webp"
          alt="TECRA" />
        <strong>TECRA</strong><span>Department of<br/>Information Technology</span></span>
      </Link>
        <nav className="small" aria-label="Department links">{links(["/student-life/it-association","/gallery","/events","/contact"])}</nav>
        <nav className="big" aria-label="Main navigation">
          {groups.map(({title,entries}) => <div className="groupBox" key={title}>
            <button aria-expanded={openDropdown===title} onClick={()=>{setSearchOpen(false);handleToggle(title)}}>{title} <ChevronDown size={17}/></button>
            {openDropdown===title && <aside>{entries.map(i=><Link key={i.href} href={i.href}>{i.label}</Link>)}</aside>}
          </div>)}
          <button className="find" aria-label="Search navigation" aria-expanded={searchOpen} onClick={()=>{handleClose();setQuery("");setSearchOpen(!searchOpen)}}><Search size={21}/></button>
          <button className="mobileMenu" onClick={()=>{handleClose();setQuery("");setSearchOpen(true)}}><Menu size={18}/> Menu</button>
          {searchOpen && <aside className="matches">
            <button onClick={close}>Close ×</button>
            <input type="search" autoFocus aria-label="Find a page" placeholder="Find a page" value={query} onChange={e=>setQuery(e.target.value)}/>
            {matches.map(i=><Link key={i.href} href={i.href}>{i.label}</Link>)}
            {!matches.length && <p>No matching pages</p>}
            <a href={brochureUrl} download>Download Brochure ↓</a>
          </aside>}
        </nav>
      </div>
      <div className="wrap"><WordReelStrip fullWidth style={{background:"transparent",border:"none"}}/></div>
    </header>;
  }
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
        <Image loading="eager" fetchPriority="low" unoptimized className="tecra-accreditation" width={342} height={210} src="/images/logos/naac-grade-a-plus.png" alt="NAAC A+ accredited" />
        <Image loading="eager" fetchPriority="low" unoptimized className="tecra-accreditation" width={333} height={210} src="/images/logos/nba-accreditation.webp" alt="NBA accreditation" />
        <Image loading="eager" fetchPriority="low" unoptimized width={220} height={220} className="tecra-emblem" src="/images/logos/tecra-dragon-phoenix.webp"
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
