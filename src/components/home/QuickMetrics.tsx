import type { QuickMetric } from "@/types";
import { AcademicSection } from "./AcademicSection";
import s from "./Academics.module.css";
export function QuickMetrics({ metrics }: { metrics: QuickMetric[] }) {
  return (
    <AcademicSection metrics id="department-metrics">
      <dl className={s.four}>
        {metrics.map((m) => (
          <div key={m.id} className={s.metric}>
            <dt>{m.label}</dt>
            <dd>
              <span className={s.sr}>
                {m.value}
                {m.suffix}
              </span>
              <span aria-hidden="true">
                <span data-count={m.value}>{m.value}</span>
                {!/^(labs|clubs)$/i.test(m.suffix?.trim() ?? "") && m.suffix}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </AcademicSection>
  );
}
