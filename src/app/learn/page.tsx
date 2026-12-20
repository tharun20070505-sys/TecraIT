import { Centre } from "./Centre";
export const metadata = {
  title: "Learning Partner | Programming, Aptitude and Communication",
  description:
    "Study programming, aptitude, communication skills and American English with guided lessons, assessments, practical tests and personalised completion certificates.",
};
export default async function Learn({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return <Centre course={(await searchParams).course} />;
}
