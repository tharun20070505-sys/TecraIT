"use server";
import { selection } from "./selection";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import mongoose from "mongoose";
import { getClubs } from "@/lib/db-data";
import { accounts, currentStudent, digest, cookieName } from "./account";

const derive = promisify(scrypt);
const dashboard = "/student/dashboard";
export async function authenticate(
  register: boolean,
  clubId: string,
  form: FormData,
) {
  const destination = selection(clubId);
  const email = z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .email()
    .safeParse(form.get("email"));
  const password = z.string().min(12).max(128).safeParse(form.get("password"));
  const name = z.string().trim().min(2).max(70).safeParse(form.get("name"));
  const fail = (code: string): never =>
    redirect(
      "/student?error=" +
        code +
        (register ? "&register=1" : "") +
        (destination.club
          ? "&club=" + encodeURIComponent(destination.club.slug)
          : ""),
    );
  if (!email.success || !password.success || (register && !name.success))
    return fail("input");
  const id = email.data;
  const token = randomBytes(32).toString("hex");
  const maxAge = 60 * 60 * 24 * 7;
  const session = {
    session: digest(token),
    expires: new Date(Date.now() + maxAge * 1000),
  };
  let error = "";
  try {
    const students = await accounts();
    const attempts = mongoose.connection.db!.collection<{
      _id: string;
      count: number;
      expires: Date;
    }>("student_attempts");
    await attempts.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
    const bucket = Math.floor(Date.now() / 600000);
    const limit = await attempts.findOneAndUpdate(
      { _id: digest(id + ":" + bucket) },
      {
        $inc: { count: 1 },
        $setOnInsert: { expires: new Date((bucket + 1) * 600000) },
      },
      { upsert: true, returnDocument: "after" },
    );
    if (!limit || limit.count > 10) error = "limit";
    else {
      const existing = await students.findOne({ _id: id });
      const salt =
        existing?.password.split(":")[0] ?? randomBytes(16).toString("hex");
      const key = (await derive(password.data, salt, 64)) as Buffer;
      if (register) {
        if (existing) error = "taken";
        else
          await students.insertOne({
            _id: id,
            name: name.data!,
            password: salt + ":" + key.toString("hex"),
            clubs: [],
            ...session,
          });
      } else if (
        !existing ||
        !timingSafeEqual(
          key,
          Buffer.from(existing.password.split(":")[1], "hex"),
        )
      )
        error = "credentials";
      else await students.updateOne({ _id: id }, { $set: session });
    }
  } catch {
    error = "service";
  }
  if (error) return fail(error);
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  redirect(destination.dashboard);
}
export async function logout() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token)
    await (
      await accounts()
    ).updateOne(
      { session: digest(token) },
      { $unset: { session: "", expires: "" } },
    );
  jar.delete(cookieName);
  redirect("/student");
}
export async function membership(clubId: string, join: boolean) {
  const student = await currentStudent();
  if (!student) redirect(selection(clubId).login);
  if (!(await getClubs()).some((c) => c.slug === clubId))
    throw new Error("Unknown club");
  await (
    await accounts()
  ).updateOne(
    { _id: student._id },
    join ? { $addToSet: { clubs: clubId } } : { $pull: { clubs: clubId } },
  );
  redirect(dashboard);
}
