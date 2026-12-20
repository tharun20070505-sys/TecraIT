import { Centre } from "../Centre";

export const metadata = { robots: { index: false } };
export default async function Original({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return <Centre course={(await searchParams).course} original />;
}
