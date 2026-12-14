import { QuickMetric } from "@/types";
import { DepartmentContentNotice } from "@/components/common/DepartmentContentNotice";
import { CountUpNumber } from "@/components/common/CountUpNumber";
import { Reveal } from "@/components/common/Reveal";
import { Stagger } from "@/components/common/Stagger";

interface QuickMetricsProps {
  metrics: QuickMetric[];
}

export function QuickMetrics({ metrics }: QuickMetricsProps) {
  return (
    <section
      className="relative text-text border-y border-sand/20 py-10 sm:py-12"
      aria-label="Department Metrics and Statistics"
    >
      <div className="w-[min(calc(100%-2*clamp(20px,3.5vw,64px)),1840px)] mx-auto">
        <Stagger className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8" kind="cards" directItems>
          {metrics.map((metric, idx) => {
            const isMissing =
              metric.value.includes("Content") ||
              metric.value.includes("REQUIRED");

            return (
              <div
                key={metric.id || idx}
                className="group flex flex-col items-start rounded-[3px] border border-sand bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-baseline">
                  {metric.prefix && (
                    <span className="text-xl font-black text-text font-mono">
                      {metric.prefix}
                    </span>
                  )}
                  {isMissing ? (
                    <DepartmentContentNotice />
                  ) : (
                    <CountUpNumber
                      className="font-heading font-black text-4xl sm:text-5xl lg:text-6xl [-webkit-text-stroke:0.5px_currentColor] text-teal-text tracking-tight tabular-nums"
                      value={metric.value}
                    />
                  )}
                  {!isMissing && metric.suffix && (
                    <span className={`font-mono text-xl font-black text-text ${metric.suffix.startsWith(" ") ? "ml-1.5" : ""}`}>
                      {metric.suffix.trim()}
                    </span>
                  )}
                </div>
                <span aria-hidden="true" className="mt-3 h-1 w-9 origin-left bg-[#ff9a50] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-x-150" />
                <Reveal effect="fade" className="mt-2">
                  <div className="text-[15px] font-black tracking-wide text-text uppercase text-left">
                    {metric.label}
                  </div>
                </Reveal>
                {metric.description && (
                  <Reveal effect="fade" className="mt-1">
                    <div className="text-[13px] text-text text-left">
                      {metric.description}
                    </div>
                  </Reveal>
                )}
              </div>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
