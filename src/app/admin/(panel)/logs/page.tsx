import Link from "next/link";
import { prisma } from "@/lib/db";

// The audit trail + raw website log. Always live.
export const dynamic = "force-dynamic";

const LIMIT = 100;

function when(d: Date) {
  return new Date(d).toISOString().replace("T", " ").slice(0, 19) + "Z";
}

export default async function LogsPage() {
  const [activity, visits, events] = await Promise.all([
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: LIMIT }),
    prisma.pageView.findMany({ orderBy: { createdAt: "desc" }, take: LIMIT }),
    prisma.event.findMany({ orderBy: { createdAt: "desc" }, take: LIMIT }),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Logs</h1>
        <p className="text-[11px] text-[var(--color-muted)]">Latest {LIMIT} per table · export for the full history</p>
      </div>

      <Section title="Audit log" subtitle="Admin & system actions" href="/admin/logs/export?type=audit">
        <Table head={["Time", "Actor", "Action", "Target", "Detail", "IP"]}>
          {activity.map((r) => (
            <Row key={r.id} cells={[when(r.createdAt), r.actor, r.action, r.target, r.detail, r.ip]} />
          ))}
        </Table>
        {activity.length === 0 && <Empty />}
      </Section>

      <Section title="Visit log" subtitle="Every page view, bots included" href="/admin/logs/export?type=visits">
        <Table head={["Time", "Path", "Device", "Browser", "Country", "Referrer", "IP", "Bot"]}>
          {visits.map((r) => (
            <Row
              key={r.id}
              cells={[
                when(r.createdAt),
                r.path,
                r.device,
                r.browser,
                [r.city, r.country].filter(Boolean).join(", "),
                r.referrer || "Direct",
                r.ip,
                r.isBot ? "yes" : "",
              ]}
            />
          ))}
        </Table>
        {visits.length === 0 && <Empty />}
      </Section>

      <Section title="Event log" subtitle="Cart, checkout & order events" href="/admin/logs/export?type=events">
        <Table head={["Time", "Event", "Path", "Value", "Meta", "Session"]}>
          {events.map((r) => (
            <Row key={r.id} cells={[when(r.createdAt), r.name, r.path, r.value ? String(r.value) : "", r.meta, r.sessionId.slice(0, 8)]} />
          ))}
        </Table>
        {events.length === 0 && <Empty />}
      </Section>
    </div>
  );
}

function Section({ title, subtitle, href, children }: { title: string; subtitle: string; href: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1 text-[11px] text-[var(--color-muted)]">{subtitle}</p>
        </div>
        <Link href={href} className="tracked border border-[var(--color-line)] px-4 py-2 text-[10px] hover:border-[var(--color-paper)]">
          Export CSV
        </Link>
      </div>
      {children}
    </section>
  );
}

function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-[var(--color-line)]">
      <table className="w-full min-w-[720px] text-left text-xs">
        <thead>
          <tr className="border-b border-[var(--color-line)] text-[var(--color-muted)]">
            {head.map((h) => (
              <th key={h} className="tracked whitespace-nowrap px-3 py-2.5 text-[10px] font-normal">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Row({ cells }: { cells: string[] }) {
  return (
    <tr className="border-b border-[var(--color-line)] last:border-0 align-top">
      {cells.map((c, i) => (
        <td key={i} className="max-w-[220px] truncate whitespace-nowrap px-3 py-2 font-mono text-[11px]" title={c}>
          {c || "—"}
        </td>
      ))}
    </tr>
  );
}

function Empty() {
  return <p className="border border-[var(--color-line)] px-3 py-6 text-center text-[11px] text-[var(--color-muted)]">No records yet.</p>;
}
