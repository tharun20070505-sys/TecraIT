import "server-only";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";

export const cookieName = "tecra_student";
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
type Student = {
  _id: string;
  name: string;
  password: string;
  clubs: string[];
  completedProjects?: string[];
  session?: string;
  expires?: Date;
};
export async function accounts() {
  if (!(await connectToDatabase()).isConnected)
    throw new Error("Student database unavailable");
  return mongoose.connection.db!.collection<Student>("portal_students");
}
export async function currentStudent() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  return (await accounts()).findOne(
    { session: digest(token), expires: { $gt: new Date() } },
    { projection: { password: 0, session: 0 } },
  );
}
