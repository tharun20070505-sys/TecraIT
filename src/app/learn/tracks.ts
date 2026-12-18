import "server-only";
import syllabus from "./syllabus.json";

export const tracks = syllabus.map(
  ({ title, summary, tools, modules, capstone, sample, tasks }) => ({
    title,
    summary,
    tools,
    capstone,
    tag: "4 months · 1 hour daily",
    steps: [
      ...modules.map((unit, index) => ({
        ...unit,
        title: unit.title,
        period: `Month ${Math.floor(index / 3) + 1} · Days ${10 * index + 1}–${10 * index + 10}`,
        sample: "",
        tasks: [tasks[index]],
        pass: 1,
      })),
      {
        title: "Final knowledge test",
        period: "Assessment",
        text: "Answer at least four of five questions correctly. Review earlier modules before retrying.",
        practice: "",
        sample: "",
        tasks: tasks.slice(12, 17),
        pass: 4,
      },
      {
        title: "Practical test",
        period: "Applied assessment",
        text: "Use the brief to answer all three questions correctly. Answers are matched as text, including capitalisation. Code is not executed.",
        sample,
        practice:
          "For separate department review, prepare your capstone. " + capstone,
        tasks: tasks.slice(17),
        pass: 3,
      },
    ],
  }),
);
