import { courses } from "./courses";
import Academy from "./Academy";
export const metadata = {
  title: "Learning Centre | Python with ML, JavaScript and Java",
  description:
    "Study programming with guided lessons, assessments, practical tests and personalised completion certificates.",
};
export default function Learn() {
  return (
    <Academy
      courses={courses.map((c) => ({
        ...c,
        steps: c.steps.map((step) => ({
          ...step,
          tasks: step.tasks.map(({ prompt, choices }) => ({ prompt, choices })),
        })),
      }))}
    />
  );
}
