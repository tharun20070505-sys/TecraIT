import { NextRequest, NextResponse } from "next/server";
import { verifySession, COOKIE_NAME } from "@/lib/auth";
import { isJpgSignature, isPngSignature, isWebpSignature, saveMedia } from "@/lib/media-upload";

const MAX_SIZE_BYTES = 4 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const sessionToken = req.cookies.get(COOKIE_NAME)?.value;
    const session = await verifySession(sessionToken);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!(file instanceof File) || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "Choose a file up to 4 MB." }, { status: 413 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = isJpgSignature(bytes) ? "jpg" : isPngSignature(bytes) ? "png" :
      isWebpSignature(bytes) ? "webp" : bytes.subarray(0, 5).toString() === "%PDF-" ? "pdf" : null;
    if (!ext) {
      return NextResponse.json({ error: "Choose a JPEG, PNG, WebP or PDF." }, { status: 400 });
    }
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const url = await saveMedia("general", fileName, bytes);

    return NextResponse.json({
      success: true,
      url,
      fileName,
      size: file.size,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process file upload" },
      { status: 500 }
    );
  }
}
