import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { updateOrderStatus } from "@/lib/order-actions";
import { ORDER_STATUSES } from "@/lib/orders";

export const dynamic = "force-dynamic";

import { formatMoney } from "@/lib/money";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="max-w-2xl">
      <Link href="/admin/orders" className="tracked text-[11px] text-[var(--color-muted)] underline hover:text-[var(--color-paper)]">
        ← All orders
      </Link>

      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold">
            Order <span className="font-mono">#{order.id.slice(-8).toUpperCase()}</span>
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            {order.createdAt.toLocaleString()}
          </p>
        </div>
        <form action={updateOrderStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={order.id} />
          <select
            name="status"
            defaultValue={order.status}
            className="border border-[var(--color-line)] bg-transparent px-3 py-2 text-sm"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s} className="bg-[var(--color-ink)]">
                {s}
              </option>
            ))}
          </select>
          <button className="tracked bg-[var(--color-paper)] px-4 py-2 text-[11px] text-[var(--color-ink)] hover:opacity-90">
            Update
          </button>
        </form>
      </div>

      <div className="mt-10 border border-[var(--color-line)] p-6">
        <h2 className="tracked mb-4 text-[11px] text-[var(--color-muted)]">Items</h2>
        <ul className="space-y-3">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between text-sm">
              <span>
                {i.name} <span className="text-[var(--color-muted)]">· Size {i.size}{i.color ? ` · ${i.color}` : ""} · Qty {i.qty}</span>
              </span>
              <span>{formatMoney(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex justify-between border-t border-[var(--color-line)] pt-4 text-sm">
          <span className="tracked text-[11px] text-[var(--color-muted)]">Total</span>
          <span>{formatMoney(order.subtotal)}</span>
        </div>
      </div>

      <div className="mt-6 border border-[var(--color-line)] p-6 text-sm">
        <h2 className="tracked mb-4 text-[11px] text-[var(--color-muted)]">Customer &amp; delivery</h2>
        <p className="font-medium">{order.fullName}</p>
        {order.email && <p className="text-[var(--color-muted)]">{order.email}</p>}
        <p className="text-[var(--color-muted)]">{order.phone}</p>
        <div className="mt-3 border-t border-[var(--color-line)] pt-3">
          <p className="text-[var(--color-muted)]">{order.line1}</p>
          {order.line2 && <p className="text-[var(--color-muted)]">{order.line2}</p>}
          <p className="text-[var(--color-muted)]">
            {order.city}
            {order.region ? `, ${order.region}` : ""} {order.postalCode}
          </p>
          <p className="text-[var(--color-muted)]">{order.country}</p>
        </div>
      </div>
    </div>
  );
}
