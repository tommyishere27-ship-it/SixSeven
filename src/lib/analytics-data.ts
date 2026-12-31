import { prisma } from "./db";

// All dashboard aggregates in one call. Bots are excluded from every metric;
// the raw visit log (see /admin/logs) keeps them. Windows are rolling
// (last 24h / 7d / 30d). Counts come back from Postgres cast to int4 (number);
// the revenue sum is int8 and arrives as a string, so Number() it.

export type Summary = { views: number; visitors: number; sessions: number };
export type Point = { day: string; views: number; visitors: number };
export type Breakdown = { label: string; count: number };
export type Funnel = {
  productViews: number;
  addToCart: number;
  checkoutStart: number;
  orders: number;
  revenue: number;
};

type WindowRow = {
  v24: number; u24: number; s24: number;
  v7: number; u7: number; s7: number;
  v30: number; u30: number; s30: number;
};
type SeriesRow = { day: string; views: number; visitors: number };
type FunnelRow = { pv: number; atc: number; cs: number; ord: number; rev: string | number };

const num = (v: unknown) => Number(v ?? 0);

function fillDays(rows: SeriesRow[]): Point[] {
  const map = new Map(rows.map((r) => [r.day, r]));
  const out: Point[] = [];
  for (let i = 13; i >= 0; i--) {
    const key = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    const r = map.get(key);
    out.push({ day: key, views: num(r?.views), visitors: num(r?.visitors) });
  }
  return out;
}

export async function getAnalytics() {
  const d30 = new Date(Date.now() - 30 * 86_400_000);

  const [windowRows, liveRows, series, funnelRows] = await Promise.all([
    prisma.$queryRaw<WindowRow[]>`
      SELECT
        count(*) FILTER (WHERE "createdAt" >= now() - interval '24 hours')::int AS v24,
        count(DISTINCT "visitorId") FILTER (WHERE "createdAt" >= now() - interval '24 hours')::int AS u24,
        count(DISTINCT "sessionId") FILTER (WHERE "createdAt" >= now() - interval '24 hours')::int AS s24,
        count(*) FILTER (WHERE "createdAt" >= now() - interval '7 days')::int AS v7,
        count(DISTINCT "visitorId") FILTER (WHERE "createdAt" >= now() - interval '7 days')::int AS u7,
        count(DISTINCT "sessionId") FILTER (WHERE "createdAt" >= now() - interval '7 days')::int AS s7,
        count(*) FILTER (WHERE "createdAt" >= now() - interval '30 days')::int AS v30,
        count(DISTINCT "visitorId") FILTER (WHERE "createdAt" >= now() - interval '30 days')::int AS u30,
        count(DISTINCT "sessionId") FILTER (WHERE "createdAt" >= now() - interval '30 days')::int AS s30
      FROM "PageView" WHERE "isBot" = false;`,
    prisma.$queryRaw<{ c: number }[]>`
      SELECT count(DISTINCT "sessionId")::int AS c
      FROM "PageView"
      WHERE "isBot" = false AND "createdAt" >= now() - interval '5 minutes';`,
    prisma.$queryRaw<SeriesRow[]>`
      SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day,
             count(*)::int AS views,
             count(DISTINCT "visitorId")::int AS visitors
      FROM "PageView"
      WHERE "isBot" = false AND "createdAt" >= now() - interval '13 days'
      GROUP BY day ORDER BY day;`,
    prisma.$queryRaw<FunnelRow[]>`
      SELECT
        (SELECT count(DISTINCT "sessionId") FROM "PageView" WHERE "isBot"=false AND path LIKE '/product/%' AND "createdAt">=now()-interval '30 days')::int AS pv,
        (SELECT count(DISTINCT "sessionId") FROM "Event" WHERE name='add_to_cart' AND "createdAt">=now()-interval '30 days')::int AS atc,
        (SELECT count(DISTINCT "sessionId") FROM "Event" WHERE name='checkout_start' AND "createdAt">=now()-interval '30 days')::int AS cs,
        (SELECT count(*) FROM "Event" WHERE name='order_placed' AND "createdAt">=now()-interval '30 days')::int AS ord,
        (SELECT coalesce(sum(value),0) FROM "Event" WHERE name='order_placed' AND "createdAt">=now()-interval '30 days')::bigint AS rev;`,
  ]);

  const [devices, countries, pages, referrers] = await Promise.all([
    prisma.pageView.groupBy({ by: ["device"], where: { isBot: false, createdAt: { gte: d30 } }, _count: { _all: true } }),
    prisma.pageView.groupBy({ by: ["country"], where: { isBot: false, createdAt: { gte: d30 } }, _count: { _all: true } }),
    prisma.pageView.groupBy({ by: ["path"], where: { isBot: false, createdAt: { gte: d30 } }, _count: { _all: true } }),
    prisma.pageView.groupBy({ by: ["referrer"], where: { isBot: false, createdAt: { gte: d30 } }, _count: { _all: true } }),
  ]);

  const toBreak = (rows: { _count: { _all: number } }[], key: string, fallback: string): Breakdown[] =>
    rows
      .map((r) => ({ label: (r as Record<string, unknown>)[key] as string || fallback, count: r._count._all }))
      .sort((a, b) => b.count - a.count);

  // Collapse referrer URLs to host, bucket empty as "Direct".
  const refMap = new Map<string, number>();
  for (const r of referrers) {
    let host = "Direct";
    if (r.referrer) {
      try {
        host = new URL(r.referrer).hostname.replace(/^www\./, "");
      } catch {
        host = r.referrer.slice(0, 40);
      }
    }
    refMap.set(host, (refMap.get(host) ?? 0) + r._count._all);
  }
  const refs = [...refMap]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const w = windowRows[0];
  const f = funnelRows[0];
  return {
    live: num(liveRows[0]?.c),
    w24: { views: num(w?.v24), visitors: num(w?.u24), sessions: num(w?.s24) } as Summary,
    w7: { views: num(w?.v7), visitors: num(w?.u7), sessions: num(w?.s7) } as Summary,
    w30: { views: num(w?.v30), visitors: num(w?.u30), sessions: num(w?.s30) } as Summary,
    series: fillDays(series),
    funnel: {
      productViews: num(f?.pv),
      addToCart: num(f?.atc),
      checkoutStart: num(f?.cs),
      orders: num(f?.ord),
      revenue: num(f?.rev),
    } as Funnel,
    devices: toBreak(devices, "device", "unknown"),
    countries: toBreak(countries, "country", "Unknown"),
    pages: toBreak(pages, "path", "/").slice(0, 8),
    referrers: refs.slice(0, 8),
  };
}
