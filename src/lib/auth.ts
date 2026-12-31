import { cookies, headers } from "next/headers";
import { createHash, timingSafeEqual } from "crypto";
import { prisma } from "./db";

const COOKIE = "admin_session";
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000; // 15 min cooldown after MAX_FAILS

function hashesEqual(a: string, b: string) {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

async function clientIp() {
  const h = await headers();
  // Leftmost x-forwarded-for. Spoofable via header injection, so this is a
  // defence-in-depth throttle on top of the password, not the only gate.
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

function token(password: string) {
  return createHash("sha256").update(`monolith:${password}`).digest("hex");
}

// Fail closed: no ADMIN_PASSWORD means no admin access (no default password).
function expected(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  return p ? token(p) : null;
}

export async function isAuthed() {
  const exp = expected();
  if (!exp) return false;
  const c = await cookies();
  return c.get(COOKIE)?.value === exp;
}

export type SignInResult = "ok" | "bad" | "locked";

export async function signIn(password: string): Promise<SignInResult> {
  const exp = expected();
  if (!exp) return "bad";

  const ip = await clientIp();
  const now = new Date();
  const rec = await prisma.loginAttempt.findUnique({ where: { ip } });
  if (rec?.lockedUntil && rec.lockedUntil > now) return "locked";

  if (hashesEqual(token(password), exp)) {
    if (rec) await prisma.loginAttempt.delete({ where: { ip } }).catch(() => {});
    await prisma.activityLog
      .create({ data: { actor: "admin", action: "admin.login", ip } })
      .catch(() => {});
    const c = await cookies();
    c.set(COOKIE, exp, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return "ok";
  }

  const fails = (rec?.fails ?? 0) + 1;
  const lock = fails >= MAX_FAILS;
  const data = {
    fails: lock ? 0 : fails, // reset the counter when we lock, so the cooldown is the gate
    lockedUntil: lock ? new Date(now.getTime() + LOCK_MS) : null,
  };
  await prisma.loginAttempt.upsert({ where: { ip }, create: { ip, ...data }, update: data });
  return lock ? "locked" : "bad";
}

export async function signOut() {
  const c = await cookies();
  c.delete(COOKIE);
}
