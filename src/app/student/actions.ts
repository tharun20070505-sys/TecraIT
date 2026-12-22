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
async function allowAttempt(id: string) {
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
  return !!limit && limit.count <= 10;
}
const passwordSchema = z.string().min(12).max(128);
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
  const password = passwordSchema.safeParse(form.get("password"));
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
    if (!(await allowAttempt(id))) error = "limit";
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
      else {
        const result = await students.updateOne(
          { _id: id, password: existing.password },
          { $set: session },
        );
        if (!result.matchedCount) error = "credentials";
      }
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

export async function changePassword(form: FormData) {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (!token) redirect("/student");
  const fail = (reason: string): never =>
    redirect("/student/password?error=" + reason);
  const current = passwordSchema.safeParse(form.get("current"));
  const next = passwordSchema.safeParse(form.get("next"));
  if (!current.success || !next.success) return fail("length");
  if (next.data !== form.get("confirm")) return fail("mismatch");
  if (current.data === next.data) return fail("same");
  let error = "";
  try {
    const students = await accounts();
    const session = digest(token);
    const account = await students.findOne(
      { session, expires: { $gt: new Date() } },
      { projection: { password: 1 } },
    );
    if (!account) error = "expired";
    else if (!(await allowAttempt("password:" + account._id))) error = "limit";
    else {
      const [salt, hash] = account.password.split(":");
      const key = (await derive(current.data, salt, 64)) as Buffer;
      if (!timingSafeEqual(key, Buffer.from(hash, "hex"))) error = "wrong";
      else {
        const fresh = randomBytes(16).toString("hex");
        const replacement = (await derive(next.data, fresh, 64)) as Buffer;
        const result = await students.updateOne(
          {
            _id: account._id,
            session,
            password: account.password,
            expires: { $gt: new Date() },
          },
          {
            $set: { password: fresh + ":" + replacement.toString("hex") },
            $unset: { session: "", expires: "" },
          },
        );
        if (!result.matchedCount) error = "expired";
      }
    }
  } catch {
    error = "service";
  }
  if (error === "expired") redirect("/student");
  if (error) return fail(error);
  jar.delete(cookieName);
  redirect("/student?changed=1");
}
