import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthed } from "@/lib/auth";

export const runtime = "nodejs";

// Admin-only CSV export of the full log tables. Capped so one click can't pull
// an unbounded result set.
const CAP = 50_000;

function csv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v == null ? "" : v instanceof Date ? v.toISOString() : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

export async function GET(req: NextRequest) {
  if (!(await isAuthed())) return new Response("Unauthorized", { status: 401 });

  const type = req.nextUrl.searchParams.get("type") ?? "visits";
  const rows =
    type === "audit"
      ? await prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: CAP })
      : type === "events"
        ? await prisma.event.findMany({ orderBy: { createdAt: "desc" }, take: CAP })
        : type === "subscribers"
          ? await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: CAP })
          : await prisma.pageView.findMany({ orderBy: { createdAt: "desc" }, take: CAP });

  const body = csv(rows as unknown as Record<string, unknown>[]);
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="sixseven-${type}-${stamp}.csv"`,
    },
  });
}
