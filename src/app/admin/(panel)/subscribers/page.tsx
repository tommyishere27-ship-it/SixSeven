import Link from "next/link";
import { prisma } from "@/lib/db";

// Newsletter signups from the storefront footer. Always live.
export const dynamic = "force-dynamic";

const LIMIT = 500;

function when(d: Date) {
  return new Date(d).toISOString().replace("T", " ").slice(0, 19) + "Z";
}

export default async function SubscribersPage() {
  const [subscribers, total] = await Promise.all([
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: LIMIT }),
    prisma.subscriber.count(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Subscribers</h1>
          <p className="mt-1 text-[11px] text-[var(--color-muted)]">
            {total} total{total > LIMIT ? ` · showing latest ${LIMIT}` : ""} · newsletter signups
          </p>
        </div>
        <Link
          href="/admin/logs/export?type=subscribers"
          className="tracked border border-[var(--color-line)] px-4 py-2 text-[10px] hover:border-[var(--color-paper)]"
        >
          Export CSV
        </Link>
      </div>

      <div className="overflow-x-auto border border-[var(--color-line)]">
        <table className="w-full min-w-[420px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-[var(--color-muted)]">
              <th className="tracked px-3 py-2.5 text-[10px] font-normal">Email</th>
              <th className="tracked px-3 py-2.5 text-[10px] font-normal">Signed up</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s.id} className="border-b border-[var(--color-line)] last:border-0">
                <td className="px-3 py-2 text-[11px]">{s.email}</td>
                <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-[var(--color-muted)]">
                  {when(s.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total === 0 && (
        <p className="border border-[var(--color-line)] px-3 py-6 text-center text-[11px] text-[var(--color-muted)]">
          No subscribers yet.
        </p>
      )}
    </div>
  );
}
