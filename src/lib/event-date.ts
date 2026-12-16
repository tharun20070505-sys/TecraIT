/** Treat a date-only event as upcoming through the end of its local campus day. */
export function isUpcomingEvent(date: string, now = new Date()): boolean {
  const local = new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit"}).formatToParts(now);
  const part = (type: string) => local.find(p => p.type === type)?.value ?? "";
  const today = part("year") + "-" + part("month") + "-" + part("day");
  const day = date.slice(0,10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= today;
}
