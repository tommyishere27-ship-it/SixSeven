import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { parseUA, ipFrom, geoFrom } from "@/lib/analytics";

// Node runtime: the Neon/Prisma adapter needs it (the Edge middleware only sets
// cookies). Always answers 204 so a beacon failure is invisible to the user.
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const aid = req.cookies.get("aid")?.value ?? "";
    const sid = req.cookies.get("sid")?.value ?? "";
    const path = typeof body.path === "string" ? body.path.slice(0, 512) : "";

    if (body.type === "event" && typeof body.name === "string") {
      await prisma.event.create({
        data: {
          name: body.name.slice(0, 64),
          path,
          visitorId: aid,
          sessionId: sid,
          value: Number.isFinite(body.value) ? Math.trunc(body.value) : 0,
          meta: body.meta ? JSON.stringify(body.meta).slice(0, 1000) : "",
        },
      });
    } else if (path.startsWith("/")) {
      const ua = req.headers.get("user-agent") ?? "";
      const { device, browser, os, isBot } = parseUA(ua);
      const { country, city } = geoFrom(req.headers);
      await prisma.pageView.create({
        data: {
          path,
          referrer: String(body.referrer ?? "").slice(0, 512),
          visitorId: aid,
          sessionId: sid,
          ip: ipFrom(req.headers),
          userAgent: ua.slice(0, 512),
          device,
          browser,
          os,
          isBot,
          country,
          city,
        },
      });
    }
  } catch {
    // ignore — never surface tracking errors
  }
  return new Response(null, { status: 204 });
}
