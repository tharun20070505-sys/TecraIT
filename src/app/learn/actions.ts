"use server";
import { createHmac } from "node:crypto";
import { z } from "zod";
import { headers } from "next/headers";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { student, progressKey } from "@/lib/student";
import { courses } from "./courses";

import { tracks } from "./tracks";

const identity = z.object({
  original: z.boolean().default(true),
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[\p{L}\p{M} .’'-]+$/u)
    .regex(/\p{L}/u),
  number: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9/-]{4,32}$/)
    .regex(/[0-9]/),
  course: z
    .number()
    .int()
    .min(0)
    .max(courses.length - 1),
});
type RecordData = { _id: string; step: number; completed?: string };
// Bound repeated lookups per deployment instance, including failed matches.
const requests = new Map<string, number>();
let windowMinute = 0;
export async function progress(
  input: z.infer<typeof identity> & { account?: boolean },
  submission?: { step: number; answers: string[] },
) {
  const valid = identity.safeParse(input);
  if (!valid.success)
    return {
      error:
        "Enter a name using letters and a university number with 4–32 characters including a digit.",
    };
  const { name, number, course } = valid.data;
  const secret = process.env.AUTH_SECRET;
  if (!secret)
    return { error: "Progress storage is unavailable. Please try later." };
  const minute = Math.floor(Date.now() / 60000);
  if (minute !== windowMinute) {
    requests.clear();
    windowMinute = minute;
  }
  const ip = (await headers()).get("x-vercel-forwarded-for") ?? "local";
  const key = createHmac("sha256", secret).update(ip).digest("hex");
  const count = requests.get(key) ?? 0;
  if (count >= 180) return { error: "Too many requests. Retry in one minute." };
  requests.set(key, count + 1);
  const user = await student();
  if (
    Boolean(user) !== Boolean(input.account) ||
    (user && (user.name !== name || user.roll !== number))
  )
    return { error: "Your session changed. Reload the page." };
  const id = user
    ? progressKey(user._id.toString(), valid.data.original, course)
    : createHmac("sha256", secret)
        .update(
          JSON.stringify([
            valid.data.original ? "learning-v1" : "academy-v2",
            name.normalize().toLowerCase().replace(/\s+/g, " "),
            number.toUpperCase(),
            course,
          ]),
        )
        .digest("hex");
  try {
    if (!(await connectToDatabase()).isConnected) throw Error();
    const records =
      mongoose.connection.db!.collection<RecordData>("learning_progress");
    const steps = (valid.data.original ? courses : tracks)[course].steps;
    let record = (await records.findOne({ _id: id })) ?? { _id: id, step: 0 };
    let feedback: string[] = [];
    if (submission) {
      const parsed = z
        .object({
          step: z.number().int(),
          answers: z.array(z.string().trim().min(1).max(80)).max(5),
        })
        .parse(submission);
      if (parsed.step === record.step && record.step < steps.length) {
        const stage = steps[record.step];
        if (parsed.answers.length !== stage.tasks.length) throw Error();
        feedback = stage.tasks.map((q, i) =>
          q.solution === parsed.answers[i] ? "" : q.hint,
        );
        if (feedback.filter((x) => !x).length >= stage.pass) {
          const step = record.step + 1;
          const updated = await records.findOneAndUpdate(
            { _id: id, step: record.step },
            {
              $set: {
                step,
                ...(step === steps.length
                  ? { completed: new Date().toISOString() }
                  : {}),
              },
            },
            { upsert: record.step === 0, returnDocument: "after" },
          );
          if (!updated) throw Error();
          record = updated;
        }
      }
    }
    return {
      step: record.step,
      completed: record.completed,
      key: id.slice(0, 20),
      feedback,
    };
  } catch {
    return {
      error: "Unable to sync progress. Check your connection and retry.",
    };
  }
}
