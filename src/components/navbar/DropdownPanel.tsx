import Link from "next/link";
import { ClubWordmark } from "@/components/clubs/ClubWordmark";
import type { Club, DbNavItem } from "@/types";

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
export default function DropdownPanel({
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
