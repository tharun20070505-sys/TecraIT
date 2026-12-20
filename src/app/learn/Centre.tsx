import { references } from "./references";
import { courses } from "./courses";
import { tracks } from "./tracks";
import Academy from "./Academy";

import { student } from "@/lib/student";
export async function Centre({
  original = false,
  course,
}: {
  original?: boolean;
  course?: string;
}) {
  const user = await student();
  const index = Number(course);

  return (
    <Academy
      original={original}
      account={user ? { name: user.name, roll: user.roll } : undefined}
      initial={
        Number.isInteger(index) &&
        index >= 0 &&
        index < (original ? courses : tracks).length
          ? index
          : 0
      }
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
