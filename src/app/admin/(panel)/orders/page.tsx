import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

import { formatMoney } from "@/lib/money";

const STATUS_COLOR: Record<string, string> = {
  PENDING: "text-amber-600",
  PAID: "text-green-400",
  SHIPPED: "text-blue-400",
  DELIVERED: "text-green-400",
  CANCELLED: "text-red-500",
};

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div>
      <h1 className="mb-10 text-2xl font-semibold">Orders</h1>

      {orders.length === 0 ? (
        <div className="border border-[var(--color-line)] py-20 text-center">
          <p className="text-sm text-[var(--color-muted)]">No orders yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[var(--color-line)]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-[var(--color-muted)]">
                <th className="tracked px-4 py-3 text-[10px] font-normal">Order</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Date</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Customer</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Items</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Total</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-[var(--color-line)] last:border-0 hover:bg-[var(--color-surface)]">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-mono underline hover:text-[var(--color-muted)]">
                      #{o.id.slice(-8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-muted)]">
                    {o.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">{o.fullName}</td>
                  <td className="px-4 py-3 text-[var(--color-muted)]">
                    {o.items.reduce((n, i) => n + i.qty, 0)}
                  </td>
                  <td className="px-4 py-3">{formatMoney(o.subtotal)}</td>
                  <td className="px-4 py-3">
                    <span className={`tracked text-[10px] ${STATUS_COLOR[o.status] ?? ""}`}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
