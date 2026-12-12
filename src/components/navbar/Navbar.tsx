"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, Mail, House, GraduationCap, Download, Search } from "lucide-react";
import { siteSettings } from "@/data/site";
import { defaultNavItems } from "@/data/navItems";
import { clubsData } from "@/data/clubs";
import { WordReelStrip } from "./WordReelStrip";
import dynamic from "next/dynamic";
import { useTneaCode } from "@/components/common/useTneaCode";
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
const ITEM_META: Record<string, { icon: string; desc: string }> = {
  "/about":                       { icon: "🏛", desc: "Academic profile, history and overview" },
  "/about#vision":                { icon: "🎯", desc: "Vision, mission and programme goals" },
  "/about#peo-pso":               { icon: "📋", desc: "Programme educational objectives and outcomes" },
  "/about#laboratories":          { icon: "🔬", desc: "Computing labs and research facilities" },
  "/about#advisory-board":        { icon: "👥", desc: "Industry and academic advisors" },
  "/student-life/it-association": { icon: "🤝", desc: "Student body governing technical initiatives" },
  "/alumni":                      { icon: "🎓", desc: "Alumni network and graduate stories" },
  "/achievements":                { icon: "🏆", desc: "Awards, competitions and student laurels" },
  "/placements":                  { icon: "💼", desc: "Recruitment records and career statistics" },
  "/campus-life":                 { icon: "🌿", desc: "Campus culture, hubs and facilities" },
  "/clubs/technexus":             { icon: "⚡", desc: "Competitive programming and hackathons" },
  "/clubs/aesthetic-ai-club":     { icon: "🤖", desc: "Machine learning and generative AI" },
  "/clubs/fine-arts-club":        { icon: "🎨", desc: "Creative arts and visual expression" },
  "/clubs/media-club":            { icon: "🎬", desc: "Photography, film and digital media" },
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
        background: "#0A0D14",
        border: "1px solid rgba(255,255,255,0.18)",
        borderRadius: "10px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.85), 0 4px 20px rgba(0,0,0,0.5)",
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
            color: "#D9A441",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#ffffff")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#D9A441")}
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
          const icon      = meta?.icon ?? "›";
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
                    width: "30px",
                    height: "30px",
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
                    <Image src={logo} alt="" width={20} height={20} style={{ objectFit: "contain" }} />
                  ) : (
                    icon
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
                        color: "rgba(255,255,255,0.60)",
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
    color: isActive ? "#F1C40F" : isOpen ? "#ffffff" : "rgba(255,255,255,0.92)",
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
            color: isOpen ? "#D9A441" : "rgba(255,255,255,0.75)",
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
  const tneaCode = useTneaCode();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const navRef = useRef<HTMLElement>(null);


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

  const phone = siteSettings.officePhone || siteSettings.departmentOffice?.phone || "+91 422 269 7799";
  const brochureUrl = siteSettings.brochurePdfUrl || "/docs/brochure.pdf";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : !!pathname?.startsWith(href);

  const handleToggle = (id: string) =>
    setOpenDropdown((curr) => (curr === id ? null : id));
  const handleClose = () => setOpenDropdown(null);

  const visibleItems = navItems.filter((n) => n.visible).sort((a, b) => a.order - b.order);

  const results = visibleItems.flatMap(item => [item, ...item.children.filter(child => child.visible)])
    .filter(item => typeof item.label === "string" && typeof item.href === "string" && item.label.toLowerCase().includes(query.trim().toLowerCase()));

  return <>
    <header ref={navRef} className="tecra-head" data-home={pathname === "/"}>
      <div className="tecra-tools">
        <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}><Phone />{phone}</a>
        <a href="mailto:it@rathinam.ac.in"><Mail />it@rathinam.ac.in</a>
        <a href="https://rathinam.global/"><House />Rathinam Home</a>
        <a href="https://portal.rathinam.in/"><GraduationCap />Student Portal</a>
        <span>NAAC A+</span><span>NBA</span>
        {tneaCode && tneaCode !== "2738" && <span>TNEA {tneaCode}</span>}
      </div>
      <Link href="/" className="tecra-brand">
        <Image loading="eager" fetchPriority="low" unoptimized className="tecra-symbol" width={236} height={210} src="/images/logos/college-symbol.webp" alt="Rathinam college logo" />
        <Image loading="eager" fetchPriority="low" unoptimized className="tecra-wordmark" width={550} height={203} src="/images/logos/college-wordmark.webp" alt="Rathinam Institute of Technology (Autonomous)" />
        <Image loading="eager" fetchPriority="low" unoptimized className="tecra-accreditation" width={342} height={210} src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAVYAAADSCAMAAAAmJxjLAAAAw1BMVEU3DDI8ETcMCgsAAAAAAAAaGRl3AGkPDA8SEBIbEBkAAAB2AWd5AGt3AGp3AGl4AGt0AGh3AGl3AGl4AGp3AGp4AGt1AGd4AGp2AGh4AGp3AGl4AGt4AGsxLzB4AGt4AGsyLzF4AGt4AGoDAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAxLzAAAAAAAAAAAAAAAAABAAAAAAAAAAAvLy8xLzAwLy8vLi4yLzAxMDAxLzAwLy8xLzAyMDExLzAyMDEzMjMxMC8PjaT4AAAAQXRSTlMACiIzO0dIExoqRGCaxtHm8fTizaVqy037/f2L9o6rZWa121W48+PD/OvLdqeG29N3mWih5/v79f3888+rp7X0+/cXExIAAB87SURBVHja7V0JW+LI1jYhEhYFoyhJEHvmxqVxQCObCHbP/P9fdatO7UtCQuOdme+r83SLkqWq3jp19lROThw5cuTIkSNHjhw5cuTIkSNHjhw5cuTIkSNHjhw5cuTIkSNHjhw5cnQgeX4jOG02Az/8u3tSv+uNJqOW5XCbHw0829Udfrzp721L3Mx+N+XO7e7Zea9/EUXRxeXV4Lr574I2uIwYDcyehwN28KLftFzdvYBj5PJ9SPk3vKmoPyw9tdUd9OMkSRHF6H+SJNHVqPF3Y1WDmlGMOh4DdY2j4VUCR9DQIgsQ3oBciX+m/WBPU8MYYCJXlE1Cq9u7TdiZpHVM/bN/D7ASrEn/1IQ1JYOKYxusjcuUDztOx3uaGiSpwLVfCJE3vELzlMYpnzCKbZJcXtcXBWFbkO+Tj/8NrNBzvNbOdfEa9tDwkqQI1jEbMYy+1yptqdHn/Iebuy44zT+LEnpDPgv0N/Tvbt+S0Kk16F8C0Q9MvWHNmxwIK+40sNJIh/UKBBvG1QJrq5ewBZoWiAmJriWMEjSFdsZrnKe8NxxN6AT5ri4kwyjhzTKRkuxVA0eBlXU6Ti+0TiPZyljGAtow4mPHVyeDsobCm5TPAZ4n+yQ0eynpD+6RwDYhBBK2Hq6DJNYp3a8GjgIrX2RxcqXKHVBZAKsFBqSwOFvhISeX7ZKGhhHXPQBQcmY7CVAVKBJxIAOLNEAdXNt9SfUJBTiqcYtfg5X2Xl0fWGVRjWbCihWWgBVxl8WUEDRICGDkH7rMMgkNwasU1IRLDoFrr2z2NOrGXOcKkyJN9qiBX6eh4FZAMPqmwHqTMqlkwvobjFYs0jS5K5ZZaA5SIm0ot6bmJLTuZFRjfl/xK0G7umj07rggkVC1tf1FsFLbG+lz2fIJbzgvG7B6d4wR6KDTpERmXQNOSSJJAUNpjYCjhBhNo975YHDeu4glSYC/rgxK84KqvJgtR8quX620hlHMcCVjUVoMr4phbUYyH8CCTQplFhXSScpkJ0ZH89uafYnzEZK9UdMPPc9rBd3zKJXXVK+q5TlKWP9Tlfpf7FlQu1XStTIvUNlqhXVETR5hNSXFMmsYydxCF7M6Cd4gkY/2RxJ2YbeXCt1TGRSfW4Cxgiu6/XW1O/wSrEJygUoQneZeFuqYBivqMsCaSDql2HQdqRxDZIY6Cdxcs9qnjd9TbpMMmifV6NttHCszL9o//9rQDYGVYQr6Ibnjw6UqK7HA2uWL+fYuoko+LTJd/R63xS97XLrGsnrkzIrbSnqGlPYH4NEm0d2wqlz0iPVhMCuI7a/1tJpcZSWCVfjqJDZ8YoE1xDqWcPd/muKsAtP1N+baI+CvuUmgiPFGX0b11LxH+wofOh9WZ7Ogzw0AA9Zy3+VosEpTGgtPBjuvBDBdtmIdS5BE4Iy47WS3XNAcMLkYDSl+saY4uhJH2VU9Umm9bp21i60Pk08pXdawfg+DlQHKTREec4FQC2FKDdZRQoMwGElkTjB5abVc0BwwbdPz8dJk7CMUB8QYqVmRDOzgda9rxZ7C87QQ1DT+WtO1GclOFvtIzrxyWLGOpbOApr1FAl2gwG2mK7JzKK7YZe0yBRJLSotIXwLrkeSe7OmYsKZfqrSakVj7CZdBCR0ZCbUkZmhkeEuZiwipM+aZxjZ3GxsNqQiGty9ZM9Jc8QBlfDTXcpAUgorbuahqT/wSrEjs9aWQEXG8KayG6gS1HYsQDGEMLMqSKxMTNAfUJ0+wIU+lAAZRKI4uD8TagzD1ye9Jfp0F1y+NtzB3AP2/7PaFlUrEALgDsWmRMLXDgtetXknsQDKdCGIgiqm5xRTHmH4RH81h/415f4YRQPte2Vc7FFay9i7b19KqAXjCHtc1ioE1SqhgjSlrjahkxAyoKy3JdCKY+z2WSYlTBuGIZcWOZVKGvxfwKQ9/fKXSakZMYyV9UNLcQ8RiQMAay7BiD5+ua4qBFE3t65bLWARaqYQ445PFJ2EgGro4SpC5GaVltC9NebTWk0uf5fyIUEBmDhECMn4URNqzOLkh+pS4Y2SGNCZokewtNDFi1/OIMrUcPAnW44RBRlaFpXz3hUkC5onHACvTHKCQbrtFsA64wcTTraOEM6AWdcUtxOo4WsKXpUh7x+ZWsABjk0d5yDdNSwJuR4CVGQIAazggcjYBHdYAJjRg9UU4KToV9+GZIpXbzpgcliKsbBJEoH4ghPhRZOuwQAawUDjA+nVJAuZlUVh53oOYpP4NT9RLg+3yNKawqVtCualBN+o4AOdci1Z1C2PE+VeNwBxImPsNK0DKuhQn6Y8JKx5TQgwOonyI/R4NeimRmHIXiMFEUBAIMlUuFJOYA2qmCjZmqUdMRHF0BazHWJtBXwsEMmUgeBbUx5fCmlJ3HUAbUdsOWDTivROwnvZZH+NoPGR0JjotMwE3WnED/OTh7yxrxWQGz1LEpSmxqjRSlBMJz19IUVcKa0XTtdHpZIQ6FbtGDCzA6JK04V9JGU+WuJQj1CM29cDEEaAfRUxWarnqBnXdoJUour2Fk8kSoeHBa3IeT+8cISOiFYaQoPlIgzWt6nl49w+MHit2DQwsIl4prCfDPp1gEamUYwKoy2oUU8RqmJ79jzBdr1MBq2rocFhBPkv+XKEU8CpzMc7xCNFKYmsjHIvgsFIGqLQwwqfvjCYVrRTMrbEKK7LfWVfIUiECnsGKPXyLJUg4m+bDOBOE54kCqZ78EDLjTKQaCzK44WBQMYZNJA8PByQ0HzRIVFjR4C5OK9wufOawPlSHlWlwDms4IJCyeh0lguXZAkPMzWYMyJmAel+xJup49h/+ZIECkbW2+j/XcRL9XgnYdl+ClRpUV6GISHKBG1dSj4fDmgrZeoKtLDqblPkgY0VhbbNaFhYZ4SNgwlUuGDjjMUAjpBxzuwsUR4tFcPG9bscmrsM+pLJ+r5Ag6NL7JBKsIxrTVRgh3Vfm+Cuw0kEKWE+6kZSMpWn7Ie9yzAVqyup/eJUvHQV1vto9M4skZ3foVWCojiRYk6ir4zq8pMx3e9PdAwVIHlm0ov+w2gdcCPEKjypK62iwgnCSynNSLltRl+my1tPE3BuQKla61JaIZSnA65TZZWTNN/q85hLLnJFi+3gsaIkn7va8vWdMUAuiKCzoUPeWLRHGypXqW2RYO9VhjQ1YEZuJBaTA2rxgPTMMQy4GUlaxwuQwY2PhjatLkcgMGhxhBVg9wZRecxCJ5bHXAjtLRCaZiXKw4ogU4GuKtL3fZDoUVuKeyrCeDC9EERoZj+pk4rjo3UClcwErUQUN4Tikl9rJgytpVsZi0EI+RFejbtBoB8PxXcQlOcxoeTk95HgkxxWjSsE7S7io4of31eb/AqyxAStJrXJcmfOKoyxsrRs5NjnNAWroWirwMWTYaZ8sR8j0hmQqWVCSzVwc9ftRJMkMCEael8vW7m0qWVeEWalpAjVLWtLgZq/S+iVYNU+udZ5IzTNYh2LIJlAkWCUKBqQySMta8+5E3RmLt6iwcuEr5DiWPZfltiZIHlkG4D9oX2mgU9Gf++Mtv8atmoPc7AsDlUWwePogtWQBeDSOFmVAVUlKC1UtmqErsKPmIwlLsvwhZ0/RDaU2pICI6lOZlU/qSNgC0DVQmHthfTqeECBWVspDPwBroy9kgKU3OFHLxAAaCSl2IQ8DWeyY9iVf62yl+IM05g8MpTxWLsGaXuyziMaK9CL2H5/U0wsliJUqacovgDU1YaVWlgzrtWAg69oZJSwwgIQpzrZQWBNrqIg9LIc/6N38ARcCVliT/j5U6dRyBxF+/saPnquRAqC9tzwYVtxnHVZsZcWcXTGM4bkwl6zuyelFymqIkoEoHojtqX+RURCRz9YoMp5NkZT6/ueHSOyIiFQqgxJJXo2VSAHhgn31LTKsFd0BrhttefMuC7dSWDFqDFarM42VFItt9a9SbhPZ1QLNKMAt+Ur0utTYkJ5QYdHJaLC/Hu1MVHyzh2ZleXUaScXJrFB6T33LAV7WMOLL2oTVGzHxTmAdpUzOF4V+umohCdNIBfwwSgV4YiX6I+2pHyoho98rVLa2e6kkA8gEy5PKpIDkmO99nugg55WLGIv8Q1ZWwmJow5PwRnSm6CHAvhxJSJkLXGByDyMRZVJqXUe9WCBOjvcHlYowu2wmWSIw1gT72IB172OlBwgBf8TdHkvU6CQYnZ2djYD8E++PEaeCdeN10bGzkUbjgtxG2BXnqHrD/zbosXRUkka9u/HeHQhI+1JMlcXiVcEe9DVYcTWk2rjH6QT+tRS7lR36l1IrGHZHZ4Oz0XV36FcdBa6klVVSIqofGWZ3iYqqXpWbTaf391NM5Cf6nHBYvz/dU5oymv1rEa5OI/052dR4/KabGrAq9S2z7/Xo5aufSPz7qcVNQgk7TSE1+iassvCvC+vr/31Yh7c6ZEmilwcTL4cnPwisEkc7btWJpQYVutINiK4wFfiTd1I9pINVp3ZflqmUDOOOJbalZ/bleIuDVafr1GRWMzlOwnCpbIbFUrzFwapR6yoxULUVWHRjpV4BiiGEl+dg1QgccR1WW0Syr8OK2JXD72DViCssCVtbBtCQAvgHD3J8Caxey/f98F/pOEAtC8/vUhVvzVd3LcUg3LzNXwx6ECBOHul3j/Tn4/2+UEUY5G/3r+jk5/tZZrjxnVyledYo23ltjk5pFHwv3yRomXfx5rmdSpPPXZYvTwSs9hJkkAKpprRYQMbzCbUIoc/GK0f1IfN12sOsfv4k+b4PL29acGOqc//D431eWB+a4zOm5vfBRLvJ5HU61+/SeilYcPOS/lNnXzUG7AkVGpCR95kpewg2lGCtmB3gI8lf9TFM3hTmmNrG+ZLbJ4vE0izVoDqsQI9TtRy39frdTmWwNvuiIkzIAPu530SxgDi3sCjzgHgrpc6TbRQv8jCm9pE+WRdmRsRRXg1WfQoPgpUWNnD+gxK5ghwNqWjgJxO5UfiEzcGwzh/p6J6nMyTC3pg4eMjFDAKsL6+MXh6pIH+24Urn4MkQ5wDrg3ETdOdMh1W0hU4kH9lJIfk9qdCOprGSwiL2gVpyR+ahKElwKKw5GdzLrENhCIPZK8VVQeohC1uM/OyNgH9vyoEGnaYHAweA9bXBbtLuzKdUkE4EKwKskw49JxRtluhIUqPAkhkM1m7327dv3W9dRugP+GtgoJoUP090IKwZwPMwVabWn03UwU5Nid0h7b0Zo8W23wTDNdUPAazPChP7+Ys2hQBr1TJ9QjjKwqprE55xSXndltjhgxcNGsDeFiitw2ANYFSTXEeASIYXNjoLrCc+iOSJrh4Blmluw6Zhwoq+JDJjksnXT2rBSqroEoVbRV2iVBgjP5Wh1b8VFWUeBGt4D+dbtMEcZMNbCawnnUf5FH4hrH+QBLMqsJ6Eb9DpV/9gWMdpLCV9pdIL2ZOSauakjDfHvqi+5YBHMqiFaQwfCPy451YJrOQULUDu3RNtNZWuZhRYYWW4vh0Kq1ymJNmtIrAqPd2gprokRyuN7ZuOHQKrD7rJ7oEhRn6YMiTtsAJMWmOdCbGFsJWlK60CWOmaoeIEUp21YKXPK+uwKpkVwbZKYkB2YO1pekkIVIZ1/v17sfOQ3Wdc3LxZzyO2kIodPvPFp93RlBYIgVdL72Eu6Nn1YT1LNG/Ujqlk/osPiV3t1TcHwAoL1lTY7Kj0vR1Wcr0imNuPbDnPTKUFAtcGK9yfnh3WhbVt7MuiwyrHAeUIl3aVtVbsAFiJeZ5VOLMMVuX6nJ8IN1elNsD6bIOVsGuOf63NrXJ6ij3uoMAqilplzGVzgD4Kb/MfDoA1t6icOrCSJmVYQcAT9wowf1V6WgwrmaB77wBYobDKlKIarFIJgXpQsras8ZYDqrGnNgOpBqz+o/41OBc5+X1umG7FQoDMMASF68LalNICpk/KpEAitFWqni/9ajNd69ut5Ip5lVPtlgBovBeJIb2p9AWYGUpgoPFSCGvnga2yugbWSHmKTFns/IM/5paqYCoSwb5/S30h4L9U5mwrrKFYuZRAnnL2f9MlN8BqFQKE8UGeEFiNiHFRGN7vabBKlcHiI9ZCBmoigVlbtnhLfW6FNVmNL6ywkiCNzO0z5bTORJMxJdxKbLWc//aopT4ei2QVe2LIUELKL8ruv4rEkJncFm/x7ieMXqrBGgCshs8WipRCqxUWwurNQXvLq1xb9qCHZBlRIlu9J+buFcRbpydWorUsarCfL3rlQ3WuEpWryU+b6eo3OFXL8sGSfTSsipnMJdSoNWD1grcHI9Iy17hX/7sxKRQCh8Ia9BPTJ1VUvyQcimBlqi0+yibvxPc0hICSCaAgwHfTGac3WvapaHqDO0F4S65xDVgfVCqEdSzLU21tqws+kY4rVoPwuo6zyTusSVMOF8Jq0iRXpol7WIw0pVUCK9EMOYN1kmca2ccb3qjwkN+ifgW6MB3e1FqwUZeAmb4bTtYbE9EP+2B9UqWtoflJVks4x0ExrKIvtcLYw0jWThSj6Fu7Ag3ZFqCKRXCE/XJDvvAUajUaQRCgH/elsD7cz9UuEMNiJqf2Qf4KiEpgFcGwWrDyh/KEuIwr7sfm3elvQ0jKdvmvQdMSXXBCuE+G9fn+/h7K518MZYVJKrR5UCaAT1wJrMKzqAMr3hFK8ViLQyYmdU1Yq19cRmQshU+RabA+ZOwZkA7gqkW+/KJEtAAyKAoMEvdMigk8VttqvZuoeorIgIoMF/Tl0Bb7cYRN3kmONK8Kq2BPcAS0VE1ehKqQt4XxVrknBNZK3IqjLIbXWnlPRv66H5ll9z8EW+HG4H0+F3VDg1Va9cRtfVHeV/QE8vZNIziRWQfF3AoChMZbn75X9f2UKAt9R12NZdy15GCPshsfyQPmFWGVTDGwpRQxALGSJ2OGgA2ZnCkMDDYkqQKwVuNW+v4DwbBxDRlA3zuZSkoP7hJV2XSsnAjXFYyh81IMK1nyshiY2ifIk78vCrWQkx7J/avDSvbe14KCNfZlVZ865DGuI+zJScqlrDnCxvP3EliJcSbUHeFKv6AFepfG64MV1lxOnleHtSslp5OEWaE1VDl7RlYUbWA6wn65Hs0lW0p+nnUvS7WoSDUM96mKai+JBqJKyw6rR1DldQJVw9iilkUWAnUMzzbbzkhxdI9hurZADHy/11xYL3s1nFc1gkUmhNWihBJ4Gs2E2LQKAZ/GbHhVS1VLIOjrEdO07ls2Bias6XFeqkerjR/lImCvM2UGfSGsJz6wM1VSZKlbRwTigcAUmCrLp6W1otyrsjsgpwVEcqWWZBQvY5Qn5yibvAeUL1/fMvr2v/kUFvjjUymsVC7nMA9Tqxt8Io7BaWBgvQR+m4RzG1leWDGIswPtdgPOhBdg+/rbr8UTQzTeWhgxLSa/J5kSIta1f9OxCtS4Z2b7C3JPn15peetjNi+HleAFxivY+UUcBvBDcJuUDfPA/4T7uK9GfesEZwRU0qy3YcTeTCer8pr6hm3eJcGK7np1lMeCwpmlSvq5AyiUwCpZm7MihQW3v2dyt6Aa+3EmM2JhNbZmZ4gnhqSgdF3riL/sS4b1aJu8B1NtwC94pDhtVwYr8SYQYIBEcRlHztC3wvqiPqVQFda2pLDSlG25dVETkFaP5mxkAX28Td69YPbMxzx5ysEebT0/PNC86tvDw8PErGqZ4sj9fZhN0MdTYaTSf0WHsbBoPKox/8nL05vxsBJu1UpqKUdXs60ItrVtzlGSSqYrSyce8aV6YZDls7e3WZ41GECNIKCc5Hc6HcuGKa0Afd/w8NFOSU8a+OoQT15HpqBh3S+k0bGT0r5SyyLMpNoeUjOSd5nmO/x+9fug/6kEe/uLjVBpWnDfplYmwU6/vKCYwfq1L9X7BxN7ZYNagnlVH41ruUib3vGLX6r3zyX2Ukhl69ADZAB9lQTbKI7d8GtfqvfPpeFFZKH+ATzmDWx3iv5/SoFwaKPmIc68b73V172kzJEjR44cOXLkyJEjR44cOXLkyJGjv5nC/zW1rF+2WnXv82V9OYD0WKQ3vrki1Otd3ZDPKiSddiO+RFfTG8CHdDPbba9uehXpit68pBfSl6VDuCoeIxq/dpMre7MmDbSiE/+Sp9d4yaz+gIL2ZBh7eEktJdF3+xepe7Wyn++opF4kPcenfK2X8OhbgqjlaLSUmj9EwB7VkC+QGmMf2hNy/OJUvI9a7SsrKhDPG2jpmdZNXEDqu2qsZ1Q4J+Yvya1wZvFZ6ruISGaUvcaLpvTK+6wfEXnA/Z2wfZWobUb6bqaN7rArbRSHSf4NNpJjxA8op2uHyRF6FL4Ql0hXshO+STvU8TZJu+JuZP863oGu1KLZB7Wj8j548nZ44i7ie37VN6l5tnme0m0Njm8VXozkyJEjR44cOXLkyJEjR44c/cPJy+bzeckTAF47Gy8W47xTWPrpBTmcYX0tayvLcAPzedaxPzfRmUt06hUezoKC5y68U3S0Y/1WUGZc7Gelh0+CvQ2XUmO5Wq0XxYcXy/fNavWx2u4ye3jh9HO5Xq1Wm9Xyh2Xjwmz7vt1u1+/v79vd2DJ73ufHZrP5QLRava92+gi8H/jY+/t6vV3uxtYn61o7dIOfnvEtuiHqN9x4vXo3nnOaoy6tgNAJW2M3AW+Br8NU2HApjfGdlwXXeXPUZ9wtjNt2bJm2cLbcrGj3Nktjx/2T7J10Drq/Mx/i8j4BVbjH2gLrJ737eo3g3+WWmQVYdyasrN+4/dWHsQNovpLIAitqeE0Izcwyrxmx8nfQb/uDqyf5Fg/5fbnc4klfLQxB4I0RmyLE0RkY/61xnwyzxBoxLLrBerM03xL4CahSjt355uEPzHMrcs7W8nbqQljxVXTCPwpgxY3Cfa2w4nZZz8b1cJ2/4/X7sbPKj2yJx7SbN9qdMWLKj80fRudwx7eLrN0+XWw3lmnHsG5nSMDOdngYhrTxfm4Ql4//QDSbzeZGjgiPDh+e/VjiEf6Z22BdmbB6GbrjGEmC9XY8m/1hvo4qh47Tdi0vVfqBxosbHn8u8fxszYZLCI1qvdyt1u+2bXJxh//ajgmLBjvETPoiDhDYmyURul623Lx/6tIk26Leg8z1f6K5N9nxJwalWB1+4jnHh73G4k+Eqymu7LASWiA5sLTr4zleRCUbtCBYiUxCDWMRtKwjX0+3683nHP+w9AtYkXN/Y2e+xX38gbQBn5FsNzfwAW4lqixDMs6QAhi3Mlh/MFiRGF9gfjW3myuBdVwKK+uYHdYPLurDHxuEa53n4vFEzMMdYlmzhRAtW5k7zJcB+YjPZUws6Eiwoik0B7KPW4Fp6OHG0nZuKaxI4xwKK0KGicYOFoa76nZWe4mu9U/GG9tkNNBBKxdzQkCtP2YnZTT/4L2fr1fmGiawBkXv+EPMvOawEjms32EPtxbBCrI1a5FtgC3HF5Jh4mG9vqz+dFGOZnNM+MiQekgsolVbCtocm3XlLzDIsNIAWNs7G6+BTkKGxA7IQAAO84vG6I93XR4eKATAEkDNQssWubmQuBU3vG+gEoU7Aku4Q4Ikt4G2Lt3xfYaa3pZvXo7nZjtGzsoYWwIfRiPEMMVmzofNfFZhnWFjTu9RiGH9eRisG6APyxg8BdY/PlZ7oNDHDJcirt381BkpOxaszB9AzpCx3EBlraibZYd1I8GKSGeaX+FWAuumCqyrVWVYF2i4i7bf9rOlxeTcLzmxDHnfIwTe15y2C3MjMoTbX5vtz8/Pn4jM4yqsY5vlXmpgIYuzDNbdT6AfNiGwloUACOKKqGKdtF4CYTG6sBxelaqs/dKXwAr3X1s9FYJb64TsZVpwWKisTT2VtcBmdQGsxHkpaFeFFausTWXDdbZWSL8O213yugyM/mEDSzI8vMA0lEC2ztt4OVhNlH1266ewW7GBtalpYJXAulqVCrCF1OHOciXskX3U2mHRSAnjqvNdvsI8zPca2ZnWPrLM1sKty5afRj8zaqzmBZGHvbB+8AEhcYc0m2EIIljXh8C6XleFNcR6c1O+KpURr5fzU0Sd044ioSlhZkQGGPk2wH8stN4HeBqXOXn30Bxx5HJuaQT3HiJKFp9jL6ycT1rj7cruvOJTDuDWPbAS4YRhGL9jr6fi/jjeD6ywBEAWE3S+xbju8k5wCpGStRFqATmy/TkPgmyxxYagEWqhsEJwYPNphsAglpKzmLEZGIR5AwMNLR2L74pgXRfDWmIJrKnlB2Tq0gVaA8s/SMN41ebVUAWNJID0fsogsy/HGFdsrm9xRHRjBgbDBbbokJRabiFuaTTOYfWQR4+krBVWYStkxmHp6Hpj6QHAui52XotiyTm/K47LmsbTYkNCtahR/LNyYBAzmrT65rYeePmSDasgjN0aLze8e8u5GcZmsIKXtTaWEsbtL47cnwasP9no4P5ji7TAsnX1S7AihyA3jv/YkG6RxMes6m4jrR1SVNLdfO1vSsFi+Q7jKk26EEtiYfGasYHFYgLYHNM1jsqtHxZYNzz5sbCKQhzGLhYCH5u9sCJ+3NhgRU4KwLrdLaqHA2DTL+VtYUh32XrQzmb7UoRznCKcW1/V489zJjG9eZ7Pjbk5lV8EYUabM3ZkfurbofPwKQWmeoAvtHe8obRryt8Oa3feKXrZuSNHjhw5cuTIkSNHjhw5cuTIkSNHjhw5cuTIkSNHjhw5cuTIkaNfo/8CjnU18qogUIoAAAAASUVORK5CYII=" alt="NAAC A+ accredited" />
        <Image loading="eager" fetchPriority="low" unoptimized className="tecra-accreditation" style={{ filter: "brightness(0.68)" }} width={333} height={210} src="/images/logos/nba-accreditation.webp" alt="NBA accreditation" />
        <Image loading="eager" fetchPriority="low" unoptimized width={220} height={220} className="tecra-emblem" src="/images/logos/tecra-dragon-phoenix.webp"
          alt="TECRA" />
        <span className="tecra-dept"><strong>TECRA</strong><br />Department of Information Technology</span>
      </Link>
      <nav className="tecra-pill" aria-label="Department navigation">
        <button className="tecra-mobile" onClick={() => setDrawerOpen(true)}><Menu /> Menu</button>
        {visibleItems.map((item, index) => <div className="tecra-desktop" key={item.id}>
          <NavLink item={item} isActive={isActive(item.href)} isOpen={openDropdown === item.id}
            alignRight={index >= visibleItems.length - 3} clubs={clubs}
            onToggle={() => handleToggle(item.id)} onClose={handleClose} />
        </div>)}
        <a className="tecra-download" href={brochureUrl} download><Download />Download Brochure</a>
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
