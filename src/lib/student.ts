import "server-only";
import { cookies } from "next/headers";
import { randomBytes, createHash, scrypt } from "node:crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "./mongodb";
export const cookie = "__Host-tecra_student";
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const token = () => randomBytes(32).toString("hex");
export const progressKey = (id: string, original: boolean, course: number) =>
  digest(JSON.stringify(["student-v1", id, original, course]));
export function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    ),
  );
}
export async function database() {
  if (
    process.env.STUDENT_PORTAL_ENABLED !== "true" ||
    !process.env.MONGODB_URI ||
    !(await connectToDatabase()).isConnected
  )
    throw Error("Student services unavailable");
  const db = mongoose.connection.db!;
  if (db.databaseName !== "tecra_it") throw Error("Incorrect database");
  return db;
}
export async function student() {
  const raw = (await cookies()).get(cookie)?.value;
  if (
    !raw ||
    !/^\w{64}$/.test(raw) ||
    process.env.STUDENT_PORTAL_ENABLED !== "true"
  )
    return null;
  const db = await database();
  return db
    .collection("students")
    .findOne(
      { session: digest(raw), expires: { $gt: new Date() } },
      { projection: { name: 1, roll: 1, verified: 1, session: 1 } },
    );
}
