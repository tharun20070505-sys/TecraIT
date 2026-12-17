import { references } from "./references";
import { courses } from "./courses";
import Academy from "./Academy";
export const metadata = {
  title: "Learning Centre | Programming, Aptitude and Communication",
  description:
    "Study programming, aptitude, communication skills and American English with guided lessons, assessments, practical tests and personalised completion certificates.",
};
export default function Learn() {
  return (
    <Academy
      courses={courses.map((c) => ({
        ...c,
        steps: c.steps.map((step) => ({
          ...step,
          reference: references[step.title] ?? null,
          tasks: step.tasks.map(({ prompt, choices }) => ({ prompt, choices })),
        })),
      }))}
    />
  );
}
