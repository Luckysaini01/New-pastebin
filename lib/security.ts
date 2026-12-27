import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";

export function makeUnlockToken(slug: string, expiresAt: number) {
  const payload = `${slug}:${expiresAt}`;
  return `${expiresAt}.${createHmac("sha256", process.env.PASTE_COOKIE_SECRET || "").update(payload).digest("hex")}`;
}

export async function hasUnlockToken(token: string | undefined, slug: string) {
  if (!token || !process.env.PASTE_COOKIE_SECRET) return false;
  const [rawExpiry, signature] = token.split(".");
  const expiry = Number(rawExpiry);
  if (!Number.isFinite(expiry) || !signature) return false;

  await io();
  if (expiry < Date.now()) return false;

  const expected = createHmac("sha256", process.env.PASTE_COOKIE_SECRET).update(`${slug}:${expiry}`).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}