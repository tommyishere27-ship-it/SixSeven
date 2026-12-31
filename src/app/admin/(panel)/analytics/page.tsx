import { getAnalytics, type Breakdown, type Point } from "@/lib/analytics-data";
import { formatPrice } from "@/lib/products";

// Analytics must always be live, never cached.
export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const a = await getAnalytics();

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <div className="flex items-center gap-2 text-[11px] text-[var(--color-muted)]">
          <span className={`h-2 w-2 rounded-full ${a.live > 0 ? "bg-green-500" : "bg-[var(--color-line)]"}`} />
          <span className="tracked">{a.live} live now</span>
        </div>
      </div>

      {/* KPI windows */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <KpiCard title="Last 24 hours" s={a.w24} />
        <KpiCard title="Last 7 days" s={a.w7} />
        <KpiCard title="Last 30 days" s={a.w30} />
      </div>

      {/* Traffic over time */}
      <Panel title="Traffic — last 14 days" subtitle="Page views (bars) · unique visitors (line)">
        <TrafficChart series={a.series} />
      </Panel>

      {/* Funnel + revenue */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Conversion funnel" subtitle="Last 30 days · unique sessions per stage">
            <Funnel f={a.funnel} />
          </Panel>
        </div>
        <Panel title="Revenue" subtitle="Orders placed · last 30 days">
          <div className="flex h-full flex-col justify-center">
            <div className="text-4xl font-semibold">{formatPrice(a.funnel.revenue)}</div>
            <div className="tracked mt-2 text-[11px] text-[var(--color-muted)]">
              {a.funnel.orders} order{a.funnel.orders === 1 ? "" : "s"} placed
            </div>
          </div>
        </Panel>
      </div>

      {/* Breakdowns */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Panel title="Top pages"><BreakdownList rows={a.pages} mono /></Panel>
        <Panel title="Top referrers"><BreakdownList rows={a.referrers} /></Panel>
        <Panel title="Devices"><BreakdownList rows={a.devices} cap /></Panel>
        <Panel title="Countries"><BreakdownList rows={a.countries} /></Panel>
      </div>
    </div>
  );
}

function KpiCard({ title, s }: { title: string; s: { views: number; visitors: number; sessions: number } }) {
  return (
    <div className="border border-[var(--color-line)] p-6">
      <div className="tracked text-[11px] text-[var(--color-muted)]">{title}</div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { v: s.visitors, l: "Visitors" },
          { v: s.sessions, l: "Sessions" },
          { v: s.views, l: "Views" },
        ].map((x) => (
          <div key={x.l}>
            <div className="text-2xl font-semibold">{x.v.toLocaleString()}</div>
            <div className="tracked mt-1 text-[10px] text-[var(--color-muted)]">{x.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="border border-[var(--color-line)] p-6">
      <div className="mb-5">
        <h2 className="text-sm font-semibold">{title}</h2>
        {subtitle && <p className="mt-1 text-[11px] text-[var(--color-muted)]">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function TrafficChart({ series }: { series: Point[] }) {
  const W = 720;
  const H = 180;
  const pad = 24;
  const max = Math.max(1, ...series.map((p) => p.views));
  const n = series.length;
  const bw = (W - pad * 2) / n;
  const x = (i: number) => pad + i * bw;
  const y = (v: number) => H - pad - (v / max) * (H - pad * 2);

  const line = series
    .map((p, i) => `${x(i) + bw / 2},${y(p.visitors)}`)
    .join(" ");

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Traffic chart">
        {series.map((p, i) => {
          const h = (p.views / max) * (H - pad * 2);
          return (
            <rect
              key={p.day}
              x={x(i) + bw * 0.2}
              y={H - pad - h}
              width={bw * 0.6}
              height={Math.max(0, h)}
              fill="var(--color-surface)"
              stroke="var(--color-line)"
            />
          );
        })}
        <polyline points={line} fill="none" stroke="var(--color-accent)" strokeWidth={2} />
        {series.map((p, i) => (
          <circle key={p.day} cx={x(i) + bw / 2} cy={y(p.visitors)} r={2.5} fill="var(--color-accent)" />
        ))}
        {series.map((p, i) =>
          i % 2 === 0 ? (
            <text key={p.day} x={x(i) + bw / 2} y={H - 6} textAnchor="middle" fontSize={9} fill="var(--color-muted)">
              {p.day.slice(5)}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}

function Funnel({ f }: { f: { productViews: number; addToCart: number; checkoutStart: number; orders: number } }) {
  const stages = [
    { l: "Product views", v: f.productViews },
    { l: "Add to cart", v: f.addToCart },
    { l: "Checkout started", v: f.checkoutStart },
    { l: "Order placed", v: f.orders },
  ];
  const top = Math.max(1, f.productViews);
  return (
    <div className="space-y-3">
      {stages.map((s, i) => {
        const pct = (s.v / top) * 100;
        const prev = i === 0 ? s.v : stages[i - 1].v;
        const step = i === 0 ? 100 : prev > 0 ? (s.v / prev) * 100 : 0;
        return (
          <div key={s.l}>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="tracked text-[var(--color-muted)]">{s.l}</span>
              <span>
                {s.v.toLocaleString()}
                {i > 0 && <span className="ml-2 text-[var(--color-muted)]">{step.toFixed(0)}%</span>}
              </span>
            </div>
            <div className="h-6 bg-[var(--color-ink)]">
              <div className="h-full bg-[var(--color-paper)]" style={{ width: `${Math.max(pct, s.v > 0 ? 3 : 0)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BreakdownList({ rows, mono, cap }: { rows: Breakdown[]; mono?: boolean; cap?: boolean }) {
  if (rows.length === 0) return <p className="text-[11px] text-[var(--color-muted)]">No data yet.</p>;
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-3">
          <div className="relative h-5 flex-1 bg-[var(--color-ink)]">
            <div className="absolute inset-y-0 left-0 bg-[var(--color-surface)]" style={{ width: `${(r.count / max) * 100}%` }} />
            <span className={`absolute inset-y-0 left-2 flex items-center text-[11px] ${mono ? "font-mono" : ""} ${cap ? "capitalize" : ""}`}>
              {r.label}
            </span>
          </div>
          <span className="w-10 text-right text-[11px] text-[var(--color-muted)]">{r.count.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}
