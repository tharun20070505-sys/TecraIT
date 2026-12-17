import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { authConfigured, signSession, COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    const seedEmail = process.env.ADMIN_SEED_EMAIL;
    const seedPassword = process.env.ADMIN_SEED_PASSWORD;

    if (!authConfigured() || !seedEmail || !seedPassword) {
      return NextResponse.json({ error: "Administrative access unavailable" }, { status: 503 });
    }
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const isAuthorized =
      trimmedEmail === seedEmail.trim().toLowerCase() && timingSafeEqual(
        createHash("sha256").update(password).digest(),
        createHash("sha256").update(seedPassword).digest()
      );

    if (!isAuthorized) {
      return NextResponse.json(
        { error: "Invalid administrative credentials provided." },
        { status: 401 }
      );
    }

    const sessionToken = await signSession(trimmedEmail);

    const res = NextResponse.json({
      success: true,
      user: {
        email: trimmedEmail,
        role: "admin",
      },
    });

    res.cookies.set({
      name: COOKIE_NAME,
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 8 * 60 * 60,
      path: "/",
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Internal authentication error" },
      { status: 500 }
    );
  }
}
