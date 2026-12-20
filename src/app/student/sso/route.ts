import { student, database, token, digest } from "@/lib/student";
export async function POST(req: Request) {
  const origin = process.env.STUDENT_ORIGIN;
  const portal = process.env.NEXT_PUBLIC_CLUB_PORTAL_URL;
  if (
    !origin ||
    !portal ||
    req.headers.get("origin") !== origin ||
    !portal.startsWith("https://") ||
    new URL(portal).origin !== portal
  )
    return new Response(null, { status: 403 });
  const user = await student();
  if (!user?.verified) return new Response(null, { status: 403 });
  const ticket = token();
  const result = await (
    await database()
  )
    .collection("students")
    .updateOne(
      { _id: user._id, session: user.session, verified: true },
      {
        $set: {
          ticket: digest(ticket),
          ticketUntil: new Date(Date.now() + 60000),
          audience: portal,
        },
      },
    );
  if (!result.matchedCount) return new Response(null, { status: 403 });
  return Response.json(
    { ticket },
    { headers: { "Cache-Control": "no-store" } },
  );
}
