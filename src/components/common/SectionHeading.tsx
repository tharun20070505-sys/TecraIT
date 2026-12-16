import React from "react";
import { cn } from "@/lib/utils";
import { ChipColor } from "./StatusChip";

interface SectionHeadingProps {
  number?: string;
  eyebrow?: string;
  eyebrowColor?: ChipColor;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  number,
  eyebrow,
  eyebrowColor = "royal-blue",
  title,
  description,
  theme = "light",
  className,
}: SectionHeadingProps) {
  const isDark = theme === "dark";

  const eyebrowColorsLight: Record<ChipColor, string> = {
    "royal-blue": "text-blue-text",
    burgundy: "text-burgundy-text",
    emerald: "text-emerald-text",
    gold: "text-gold-text",
    teal: "text-teal-text",
    indigo: "text-teal-text",
    midnight: "text-teal-text",
    "status-success": "text-teal-text",
    "status-warning": "text-teal-text",
    "status-error": "text-teal-text",
    "status-info": "text-blue-text",
  };

  // Ensure eyebrow contains words only (no bullets or symbols)
  const cleanEyebrow = eyebrow ? eyebrow.replace(/[•|/&]/g, " ").replace(/\s+/g, " ").trim() : undefined;

  return (
    <div className={cn("department-heading space-y-4 max-w-4xl text-left", className)}>
      {/* Short Eyebrow Label (uppercase, weight 600, letter spacing, words only) */}
      {(number || cleanEyebrow) && (
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
          {cleanEyebrow && (
            <div>
              <span
                className={cn(
                  "tracking-widest font-semibold",
                  isDark ? "text-gold" : eyebrowColorsLight[eyebrowColor]
                )}
              >
                {cleanEyebrow}
              </span>
            </div>
          )}
        </div>
      )}

      <h2
        className={cn(
          "font-heading text-balance font-extrabold text-[clamp(1.8rem,3.6vw,3.2rem)] leading-[1.13] tracking-[-0.045em] text-left",
          isDark ? "text-white" : "text-text"
        )}
      >
        {title}
      </h2>


      {/* Optional Description (human, 17-18px body, line height 1.6) */}
      {description && (
        <div>
          <p
            className={cn(
              "text-[17px] sm:text-[18px] leading-[1.7] text-left max-w-3xl",
              isDark ? "text-sand/85" : "text-text-muted"
            )}
          >
            {description}
          </p>
        </div>
      )}
    </div>
  );
}
