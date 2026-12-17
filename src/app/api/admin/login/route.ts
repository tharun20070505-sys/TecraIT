import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { authConfigured, signSession, COOKIE_NAME } from "@/lib/auth";

// Per-instance backstop. Bound memory even when clients rotate addresses.
const attempts = new Map<string, { failures: number; until: number }>();

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
      || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const now = Date.now();
    const previous = attempts.get(ip);
    const bucket = previous && previous.until > now ? previous : { failures: 0, until: now + 600000 };
    if (bucket.failures >= 5) {
      return NextResponse.json({ error: "Too many attempts. Try again later." }, {
        status: 429, headers: { "Retry-After": String(Math.ceil((bucket.until - now) / 1000)) },
      });
    }
    const { email, password } = (await req.json().catch(() => null)) ?? {};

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
      timingSafeEqual(
        createHash("sha256").update(trimmedEmail).digest(),
        createHash("sha256").update(seedEmail.trim().toLowerCase()).digest()
      );
    const passwordMatches = timingSafeEqual(
        createHash("sha256").update(password).digest(),
        createHash("sha256").update(seedPassword).digest()
      );

    if (!isAuthorized || !passwordMatches) {
      if (attempts.size >= 10000) attempts.delete(attempts.keys().next().value!);
      bucket.failures++;
      attempts.set(ip, bucket);
      return NextResponse.json(
        { error: "Invalid administrative credentials provided." },
        { status: 401 }
      );
    }

    attempts.delete(ip);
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
