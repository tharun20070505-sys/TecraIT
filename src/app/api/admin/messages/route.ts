import { NextRequest, NextResponse } from "next/server";
import { verifySession, COOKIE_NAME } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ContactMessage } from "@/models";

export async function GET(req: NextRequest) {
  const sessionToken = req.cookies.get(COOKIE_NAME)?.value;
  const session = await verifySession(sessionToken);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { isConnected } = await connectToDatabase();
    if (!isConnected) {
      return NextResponse.json({ error: "Inbox unavailable" }, { status: 503 });
    }

    const messages = await ContactMessage.find()
      .sort({ createdAt: -1 })
      .lean();
    const unreadCount = await ContactMessage.countDocuments({
      isRead: false,
      isArchived: false,
    });

    return NextResponse.json({ messages, unreadCount, isFallback: false });
  } catch (err: unknown) {
    console.error("[Messages List Error]", err);
    return NextResponse.json({ error: "Failed to fetch inquiries" }, { status: 500 });
  }
}
