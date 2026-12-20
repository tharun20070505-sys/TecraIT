import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { verifySession, COOKIE_NAME } from "@/lib/auth";
import { database } from "@/lib/student";
const roles = [
  "Principal",
  "HOD",
  "Faculty Coordinator",
  "Club President",
  "Club Vice President",
  "Club Secretary",
  "Technical Lead",
  "Training Lead",
  "Student Mentor",
  "Event Coordinator",
  "Student",
];
async function admin() {
  const user = await verifySession((await cookies()).get(COOKIE_NAME)?.value);
  if (user?.role !== "admin") redirect("/admin/login");
  return user.email;
}
async function review(data: FormData) {
  "use server";
  const reviewedBy = await admin();
  const db = await database(),
    _id = new Types.ObjectId(String(data.get("id"))),
    choice = data.get("choice");
  const audit = { reviewedBy, reviewedAt: new Date() };
  if (choice === "role") {
    const role = String(data.get("role"));
    const clubId = String(data.get("clubId"));
    if (
      !roles.includes(role) ||
      !["technexus", "aesthetic-ai-club"].includes(clubId)
    )
      throw Error();
    const account = await db
      .collection("students")
      .findOne({ email: reviewedBy }, { projection: { _id: 1 } });
    await db
      .collection("club_memberships")
      .updateOne(
        {
          _id,
          clubId,
          status: "Approved",
          studentId: { $ne: account ? String(account._id) : "" },
        },
        {
          $set: {
            role,
            ["roleChanges." + crypto.randomUUID()]: { role, ...audit },
          },
        },
      );
  } else if (choice === "Verify")
    await db
      .collection("students")
      .updateOne(
        { _id, verified: false },
        { $set: { ...audit, verified: true } },
      );
  else if (choice === "Approved" || choice === "Declined") {
    const clubId = String(data.get("clubId"));
    if (!["technexus", "aesthetic-ai-club"].includes(clubId)) throw Error();
    await db
      .collection("club_memberships")
      .updateOne(
        { _id, clubId, status: "Pending" },
        { $set: { ...audit, status: choice } },
      );
  }
  revalidatePath("/admin/students");
}
export default async function Students() {
  await admin();
  if (process.env.STUDENT_PORTAL_ENABLED !== "true")
    return <p>Student services are disabled.</p>;
  const db = await database();
  const users = db.collection("students");
  const projection = { name: 1, email: 1, roll: 1 };
  const pending = await users
    .find({ verified: false }, { projection })
    .limit(50)
    .toArray();
  const apps = await db
    .collection("club_memberships")
    .find({ status: "Pending" })
    .limit(50)
    .toArray();
  const active = await db
    .collection("club_memberships")
    .find(
      { status: "Approved" },
      { projection: { studentId: 1, role: 1, clubId: 1 } },
    )
    .sort({ clubId: 1 })
    .toArray();
  const people = await users
    .find(
      {
        _id: {
          $in: [...apps, ...active].map((a) => new Types.ObjectId(a.studentId)),
        },
        verified: true,
      },
      { projection },
    )
    .toArray();
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Student verification</h1>
      <p>
        Check the college roster and confirm control of the email address with
        the student before verifying.
      </p>
      {pending.map((u) => (
        <form className="my-4" action={review} key={String(u._id)}>
          {u.roll} · {u.name} · {u.email}{" "}
          <input type="hidden" name="id" value={String(u._id)} />
          <button className="underline" name="choice" value="Verify">
            Verify
          </button>
        </form>
      ))}
      <h2 className="text-xl font-bold">Club applications</h2>
      {apps.map((a) => {
        const u = people.find((p) => String(p._id) === a.studentId);
        return (
          u && (
            <form action={review} className="my-4" key={String(a._id)}>
              {u.roll} · {u.name} · {a.clubId}
              <input type="hidden" name="id" value={String(a._id)} />
              <input type="hidden" name="clubId" value={a.clubId} />{" "}
              <button className="underline" name="choice" value="Approved">
                Approve
              </button>{" "}
              /{" "}
              <button className="underline" name="choice" value="Declined">
                Decline
              </button>
            </form>
          )
        );
      })}
      <h2 className="text-xl font-bold">Club roles</h2>
      <p>
        Grant staff roles only after validating the appointment with the
        department. Each appointment applies to one club.
      </p>
      {active.map((a) => {
        const u = people.find((p) => String(p._id) === a.studentId);
        return (
          u && (
            <form key={String(a._id)} action={review} className="my-4">
              {u.name} · {u.roll} · {a.clubId}{" "}
              <input type="hidden" name="id" value={String(a._id)} />
              <input type="hidden" name="clubId" value={a.clubId} />
              <select
                name="role"
                aria-label="Club role"
                defaultValue={a.role || "Student"}
              >
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>{" "}
              <button name="choice" value="role" className="underline">
                Save role
              </button>
            </form>
          )
        );
      })}
    </main>
  );
}
