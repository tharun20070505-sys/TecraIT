import "server-only";
import mongoose from "mongoose";
import type { IClub } from "@/models/Club";
import type { IClubImageDoc } from "@/models/ClubImage";
import type { IClubMemberDoc } from "@/models/ClubMember";

export const technicalIds = ["technexus", "aesthetic-ai-club"];
const uri = process.env.TECRA_CLUBS_URI?.trim();
let pending: Promise<mongoose.mongo.MongoClient> | undefined;

export function officialClub(clubId: string) {
  return Boolean(uri) && technicalIds.includes(clubId);
}

export async function readTechnicalClub(clubId: string) {
  if (!uri || !officialClub(clubId)) throw new Error("Unknown technical club");
  if (!pending) {
    const client = new mongoose.mongo.MongoClient(uri);
    pending = client.connect().catch(async () => {
      pending = undefined;
      await client.close();
      throw new Error("Club database unavailable");
    });
  }
  const db = (await pending).db("tecra_it");
  const filter = { clubId, active: true };
  const order = { order: 1, createdAt: 1 } as const;
  // Older records use slug alone. Never accept a conflicting explicit clubId.
  return Promise.all([
    db.collection<IClub>("clubs").findOne({
      slug: clubId,
      $or: [{ clubId }, { clubId: { $exists: false } }],
    }),
    db
      .collection<IClubImageDoc>("clubimages")
      .find(filter)
      .sort(order)
      .toArray(),
    db
      .collection<IClubMemberDoc>("clubmembers")
      .find(filter)
      .sort(order)
      .toArray(),
  ]);
}
