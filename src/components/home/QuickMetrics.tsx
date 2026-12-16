import type { QuickMetric } from "@/types";
import { AcademicSection } from "./AcademicSection";
import s from "./Academics.module.css";
import { Cpu, Users, Handshake, BookOpen } from "lucide-react";
const icons = [Cpu, Users, Handshake, BookOpen];
export function QuickMetrics({ metrics }: { metrics: QuickMetric[] }) {
  return (
    <AcademicSection metrics>
      <dl className={s.four}>
        {metrics.map((m, i) => { const Icon = icons[i % icons.length]; return (
          <div key={m.id} className={s.metric}>
            <dt>{m.label}</dt>
            <dd>
              <span className={s.sr}>
                {m.value}
                {m.suffix}
              </span>
              <span aria-hidden="true">
                <span data-count={m.value}>{m.value}</span>
                {m.suffix}
              </span>
            </dd>
            <Icon aria-hidden="true" />
          </div>
        ); })}
      </dl>
    </AcademicSection>
  );
}
