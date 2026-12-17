"use server";
import { cookies, headers } from "next/headers";
import { randomUUID, createHash } from "node:crypto";
import mongoose from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { dayIST, tests } from "./bank";
import type { Board } from "./questions";

const request = z.object({
  mode: z.number().int().min(0).max(3),
  day: z.number().int(),
  answers: z.array(z.string().trim().min(1).max(100)).max(8),
  publish: z.boolean(),
});
// Limit public score writes per instance without retaining raw network addresses.
const writes = new Map<string, number>();
let minute = 0;
async function allowWrite() {
  const now = Math.floor(Date.now() / 60000);
  if (now !== minute) {
    writes.clear();
    minute = now;
  }
  const ip = (await headers()).get("x-vercel-forwarded-for") ?? "local";
  const key = createHash("sha256").update(ip).digest("hex");
  const count = writes.get(key) ?? 0;
  if (count >= 60) return false;
  writes.set(key, count + 1);
  return true;
}

async function board(
  mode: number,
  day: number,
  score?: number,
): Promise<Board> {
  const period = mode === 0 ? day : 0;
  try {
    if (score !== undefined && !(await allowWrite())) throw Error();
    const jar = await cookies();
    let id = jar.get("quiz-player")?.value;
    if (score !== undefined && !id) {
      id = randomUUID();
      jar.set("quiz-player", id, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 31536000,
        path: "/",
      });
    }
    const me = id
      ? "Coder " +
        createHash("sha256").update(id).digest("hex").slice(0, 8).toUpperCase()
      : "";
    if (!(await connectToDatabase()).isConnected) throw Error();
    const scores = mongoose.connection.db!.collection<{
      _id: string;
      mode: number;
      period: number;
      name: string;
      score: number;
    }>("quiz_scores");
    if (score !== undefined) {
      await scores.updateOne(
        { _id: [mode, period, me].join("-") },
        { $max: { score }, $setOnInsert: { mode, period, name: me } },
        { upsert: true },
      );
    }
    const rows = await scores
      .find({ mode, period })
      .sort({ score: -1, name: 1 })
      .limit(10)
      .toArray();
    return { rows: rows.map(({ name, score }) => ({ name, score })), me };
  } catch {
    return { rows: [], me: "", offline: true };
  }
}
export async function loadBoard(mode: number, day: number) {
  if (!Number.isInteger(mode) || mode < 0 || mode > 3 || !Number.isInteger(day))
    throw Error();
  return board(mode, day);
}
export async function submit(input: z.infer<typeof request>) {
  const { mode, day, answers, publish } = request.parse(input);
  if (mode === 0 && day !== dayIST()) return null;
  const { items } = tests(dayIST())[mode];
  if (answers.length !== items.length) throw Error();
  const score = items.filter((item, i) => item.answer === answers[i]).length;
  return {
    score,
    review: items.map(({ answer, why }) => ({ answer, why })),
    board: publish ? await board(mode, day, score) : null,
  };
}
