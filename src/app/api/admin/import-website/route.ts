import { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createHash } from "node:crypto";
import { verifySession, COOKIE_NAME } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { websiteImported, markWebsiteImported } from "@/lib/website-import";
import { Faculty, Event, GalleryImage } from "@/models";
import { facultyData } from "@/data/roster";
import { eventsData } from "@/data/events";
import { galleryItems } from "@/data/gallery";

function idFor(key: string) {
  return new Types.ObjectId(createHash("sha256").update(key).digest("hex").slice(0, 24));
}

// Import only bundled public content. Stable IDs make retries safe after partial writes.
export async function POST(req: NextRequest) {
  if (!await verifySession(req.cookies.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await connectToDatabase()).isConnected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  if (await websiteImported()) return NextResponse.json({ imported: false });
  await Promise.all([
    Faculty.bulkWrite(facultyData.map(({ id, ...record }) => ({
      updateOne: {
        filter: { $or: [{ _id: idFor(id) }, { name: record.name }] },
        update: { $setOnInsert: { ...record, _id: idFor(id) } }, upsert: true, timestamps: false,
      },
    }))),
    Event.bulkWrite(eventsData.map(({ id, registrationUrl, ...record }) => ({
      updateOne: {
        filter: { $or: [{ _id: idFor(id) }, { slug: record.slug }] },
        update: { $setOnInsert: { ...record, _id: idFor(id), registerUrl: registrationUrl || "" } },
        upsert: true, timestamps: false,
      },
    }))),
    GalleryImage.bulkWrite(galleryItems.map(({ id, ...record }, order) => ({
      updateOne: {
        filter: { $or: [{ _id: idFor(id) }, { title: record.title, imageUrl: record.imageUrl }] },
        update: { $setOnInsert: { ...record, _id: idFor(id), order } }, upsert: true, timestamps: false,
      },
    }))),
  ]);
  await markWebsiteImported();
  revalidatePath("/", "layout");
  return NextResponse.json({ imported: true });
}
