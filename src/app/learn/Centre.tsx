import { references } from "./references";
import { courses } from "./courses";
import { tracks } from "./tracks";
import Academy from "./Academy";

export function Centre({ original = false }: { original?: boolean }) {
  return (
    <Academy
      original={original}
      courses={(original ? courses : tracks).map((c, i) => ({
        ...c,
        readings: courses[i].steps.flatMap(({ title }) =>
          references[title] ? [{ title, source: references[title] }] : [],
        ),
        steps: c.steps.map((step) => ({
          ...step,
          reference: references[step.title] ?? null,
          tasks: step.tasks.map(({ prompt, choices }) => ({ prompt, choices })),
        })),
      }))}
    />
  );
}
