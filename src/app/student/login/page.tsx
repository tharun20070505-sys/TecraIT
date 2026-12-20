import Auth from "../Auth";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return <Auth create={false} error={!!(await searchParams).error} />;
}
