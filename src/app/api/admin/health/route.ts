import { NextRequest, NextResponse } from "next/server";
import { verifySession, COOKIE_NAME } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  Faculty,
  Event,
  GalleryImage,
  ContactMessage,
  HealthCheck,
} from "@/models";

export async function GET(req: NextRequest) {
  const sessionToken = req.cookies.get(COOKIE_NAME)?.value;
  const session = await verifySession(sessionToken);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const started = Date.now();
  try {
    const { isConnected } = await connectToDatabase();
    if (!isConnected) throw Error();
    const [faculty, events, gallery, messages, unread, recent] = await Promise.all([
      Faculty.countDocuments(), Event.countDocuments(), GalleryImage.countDocuments(),
      ContactMessage.countDocuments({ isArchived: false }),
      ContactMessage.countDocuments({ isArchived: false, isRead: false }),
      ContactMessage.find({ isArchived: false }).select("name subject createdAt isRead")
        .sort({ createdAt: -1 }).limit(5).lean(),
    ]);
    return NextResponse.json({
      counts: { faculty, events, gallery, messages, unread }, recent,
      checkedAt: new Date(), latencyMs: Date.now() - started,
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const sessionToken = req.cookies.get(COOKIE_NAME)?.value;
  const session = await verifySession(sessionToken);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startTime = Date.now();
  let status: "healthy" | "degraded" | "down" = "healthy";
  let latencyMs = 0;
  let message = "Database write verified.";

  try {
    const { isConnected } = await connectToDatabase();
    latencyMs = Date.now() - startTime;

    if (isConnected) {
      await HealthCheck.create({
        service: "tecra-core-portal",
        status: "healthy",
        latencyMs,
        message: "Diagnostics triggered from Admin Console",
        checkedAt: new Date(),
      });
    } else {
      status = "degraded";
      message = "Database unavailable.";
    }
  } catch {
    status = "degraded";
    latencyMs = Date.now() - startTime;
    message = "Could not record the check.";
  }

  return NextResponse.json({
    success: status === "healthy",
    triggeredAt: new Date().toISOString(),
    status,
    latencyMs,
    message,
  });
}
