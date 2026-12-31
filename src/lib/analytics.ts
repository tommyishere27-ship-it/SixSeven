import { cookies, headers } from "next/headers";
import { prisma } from "./db";

// --- pure parsers (also used by the /api/track route) ---

export function parseUA(ua: string) {
  const s = ua.toLowerCase();
  const isBot =
    /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|embedly|preview|monitor|curl|wget|python-requests|axios|headless|lighthouse|pingdom|uptimerobot/.test(
      s,
    );
  const device = /ipad|tablet|playbook|silk/.test(s)
    ? "tablet"
    : /mobile|iphone|ipod|android.*mobile|windows phone/.test(s)
      ? "mobile"
      : "desktop";
  const browser = /edg\//.test(s)
    ? "Edge"
    : /opr\/|opera/.test(s)
      ? "Opera"
      : /samsungbrowser/.test(s)
        ? "Samsung"
        : /chrome|crios/.test(s)
          ? "Chrome"
          : /firefox|fxios/.test(s)
            ? "Firefox"
            : /safari/.test(s)
              ? "Safari"
              : "Other";
  const os = /windows/.test(s)
    ? "Windows"
    : /iphone|ipad|ipod|ios/.test(s)
      ? "iOS"
      : /mac os|macintosh/.test(s)
        ? "macOS"
        : /android/.test(s)
          ? "Android"
          : /linux/.test(s)
            ? "Linux"
            : "Other";
  return { device, browser, os, isBot };
}

export function ipFrom(h: Headers) {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
}

export function geoFrom(h: Headers) {
  const city = h.get("x-vercel-ip-city");
  return {
    country: h.get("x-vercel-ip-country") || "",
    city: city ? decodeURIComponent(city) : "",
  };
}

// --- server-side writers (server actions / components / routes) ---
// Both swallow their own errors: analytics must never break a user action.

export async function logEvent(
  name: string,
  opts?: { path?: string; value?: number; meta?: Record<string, unknown> },
) {
  try {
    const c = await cookies();
    await prisma.event.create({
      data: {
        name: name.slice(0, 64),
        path: opts?.path ?? "",
        value: opts?.value ?? 0,
        meta: opts?.meta ? JSON.stringify(opts.meta).slice(0, 1000) : "",
        visitorId: c.get("aid")?.value ?? "",
        sessionId: c.get("sid")?.value ?? "",
      },
    });
  } catch {
    // ignore
  }
}

export async function logActivity(
  action: string,
  opts?: { actor?: string; target?: string; detail?: string },
) {
  try {
    const h = await headers();
    await prisma.activityLog.create({
      data: {
        actor: opts?.actor ?? "admin",
        action: action.slice(0, 64),
        target: (opts?.target ?? "").slice(0, 256),
        detail: (opts?.detail ?? "").slice(0, 512),
        ip: ipFrom(h),
      },
    });
  } catch {
    // ignore
  }
}
