import { connection } from "next/server";
import { dayIST, tests } from "./bank";
import Zone from "./Zone";
export const metadata = {
  title: "Technical Quiz Zone",
  description:
    "Practise Python and JavaScript, complete daily coding challenges and test your technical skills.",
};
export default async function Quiz() {
  await connection();
  const day = dayIST();
  const activities = tests(day).map(({ title, items }) => ({
    title,
    items: items.map(({ prompt, code, choices }) => ({
      prompt,
      code,
      choices,
    })),
  }));
  return <Zone day={day} activities={activities} />;
}
