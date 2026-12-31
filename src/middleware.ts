import { NextResponse, type NextRequest } from "next/server";

// Edge middleware: hand every storefront visitor a stable anonymous id (aid)
// and a rolling 30-minute session id (sid). No DB here — the page-view write
// happens in /api/track, which reads these cookies. httpOnly: only the server
// reads them, never client JS.
const YEAR = 60 * 60 * 24 * 365;
const SESSION = 60 * 30;

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };

  if (!req.cookies.get("aid")) {
    res.cookies.set("aid", crypto.randomUUID(), { ...opts, maxAge: YEAR });
  }
  // Refresh (slide) the session window on every navigation.
  const sid = req.cookies.get("sid")?.value ?? crypto.randomUUID();
  res.cookies.set("sid", sid, { ...opts, maxAge: SESSION });
  return res;
}

export const config = {
  // Storefront pages only: skip Next internals, the API, the admin panel, and
  // any path with a file extension (assets).
  matcher: ["/((?!_next/|api/|admin|.*\\.).*)"],
};
