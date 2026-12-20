"use server";
import { cookie, token, derive, database, digest } from "@/lib/student";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
const credentials = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(128),
});
const identity = credentials.extend({
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[\p{L}\p{M} .’'-]+$/u)
    .regex(/\p{L}/u),
  roll: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9/-]{4,32}$/)
    .regex(/[0-9]/),
});
async function authenticate(data: FormData, register: boolean) {
  const fields = Object.fromEntries(data);
  const { email, password } = credentials.parse(fields);
  const domain = process.env.STUDENT_EMAIL_DOMAIN?.trim().toLowerCase();
  if (!domain || !email.endsWith("@" + domain)) throw Error();
  const db = await database();
  const ip = (await headers()).get("x-vercel-forwarded-for") || "local";
  const window = Math.floor(Date.now() / 600000);
  for (const [key, max] of [
    ["ip:" + ip, 80],
    ["email:" + email, 10],
  ] as const) {
    const hit = await db
      .collection<{ _id: string; count: number; expires: Date }>(
        "student_limits",
      )
      .findOneAndUpdate(
        { _id: digest(window + key) },
        {
          $inc: { count: 1 },
          $setOnInsert: { expires: new Date(Date.now() + 1200000) },
        },
        { upsert: true, returnDocument: "after" },
      );
    if (!hit || hit.count > max) throw Error();
  }
  const users = db.collection("students");
  const raw = token(),
    session = digest(raw),
    expires = new Date(Date.now() + 8 * 3600000);
  if (register) {
    const { name, roll } = identity.parse(fields);
    if (!(await users.indexExists(["unique_email", "unique_roll"])))
      throw Error();
    const salt = token();
    await users.insertOne({
      name,
      roll,
      email,
      salt,
      hash: (await derive(password, salt)).toString("hex"),
      verified: false,
      createdAt: new Date(),
      session,
      expires,
    });
  } else {
    const user = await users.findOne({ email });
    const hash = await derive(password, user?.salt ?? token());
    if (!user || !timingSafeEqual(hash, Buffer.from(user.hash, "hex")))
      throw Error();
    const result = await users.updateOne(
      { _id: user._id, hash: user.hash },
      { $set: { session, expires }, $unset: { portal: 1, ticket: 1 } },
    );
    if (!result.matchedCount) throw Error();
  }
  (await cookies()).set(cookie, raw, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    expires,
  });
}
export async function login(data: FormData) {
  try {
    await authenticate(data, false);
  } catch {
    redirect("/student/login?error=1");
  }
  redirect("/student/dashboard");
}
export async function register(data: FormData) {
  try {
    await authenticate(data, true);
  } catch {
    redirect("/student/register?error=1");
  }
  redirect("/student/dashboard");
}
export async function logout() {
  const jar = await cookies();
  const raw = jar.get(cookie)?.value;
  if (raw)
    await (
      await database()
    )
      .collection("students")
      .updateOne(
        { session: digest(raw) },
        { $unset: { session: 1, portal: 1, ticket: 1, expires: 1 } },
      );
  jar.set(cookie, "", { path: "/", secure: true, httpOnly: true, maxAge: 0 });
  redirect("/student/login");
}
