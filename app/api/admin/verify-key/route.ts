import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { makeUnlockToken } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const configuredKey = process.env.ADMIN_ACCESS_KEY;
    if (!configuredKey || configuredKey.length < 32 || !process.env.PASTE_COOKIE_SECRET) {
      return NextResponse.json({ error: "Admin key is not configured. Add a 32-character ADMIN_ACCESS_KEY and PASTE_COOKIE_SECRET on the server." }, { status: 503 });
    }
    const body = await request.json();
    const suppliedKey = String(body.key || "");
    const expected = createHash("sha256").update(configuredKey).digest();
    const supplied = createHash("sha256").update(suppliedKey).digest();
    if (!timingSafeEqual(expected, supplied)) return NextResponse.json({ error: "Admin key did not match." }, { status: 401 });

    const expiresAt = Date.now() + 60 * 60 * 1000;
    const response = NextResponse.json({ verified: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set("admin_verified", makeUnlockToken("admin:portal", expiresAt), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", expires: new Date(expiresAt) });
    return response;
  } catch {
    return NextResponse.json({ error: "Could not verify the admin key." }, { status: 400 });
  }
}

