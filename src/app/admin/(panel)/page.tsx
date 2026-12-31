import Link from "next/link";
import { getProducts, formatPrice } from "@/lib/products";
import { prisma } from "@/lib/db";
import DeleteProductButton from "@/components/delete-product-button";

export default async function AdminDashboard() {
  const [products, orders] = await Promise.all([
    getProducts({ includeInactive: true }),
    prisma.order.findMany({ select: { status: true, subtotal: true } }),
  ]);
  const active = products.filter((p) => p.active).length;
  const featured = products.filter((p) => p.featured).length;

  const pending = orders.filter((o) => o.status === "PENDING").length;
  // Revenue counts only paid orders. PENDING means awaiting payment (no COD),
  // so it is excluded until marked PAID.
  const PAID = ["PAID", "SHIPPED", "DELIVERED"];
  const revenue = orders
    .filter((o) => PAID.includes(o.status))
    .reduce((n, o) => n + o.subtotal, 0);

  const stats = [
    { label: "Total Products", value: products.length },
    { label: "Active", value: active },
    { label: "Featured", value: featured },
    { label: "Orders", value: orders.length },
    { label: "Awaiting Payment", value: pending },
    { label: "Revenue", value: formatPrice(revenue) },
  ];

  return (
    <div>
      <div className="mb-10 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link
          href="/admin/products/new"
          className="tracked bg-[var(--color-paper)] px-5 py-2.5 text-[11px] text-[var(--color-ink)] hover:opacity-90"
        >
          + Add Product
        </Link>
      </div>

      <div className="mb-10 grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="border border-[var(--color-line)] p-6">
            <div className="text-3xl font-semibold">{s.value}</div>
            <div className="tracked mt-2 text-[11px] text-[var(--color-muted)]">{s.label}</div>
          </div>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="border border-[var(--color-line)] py-20 text-center">
          <p className="text-sm text-[var(--color-muted)]">No products yet.</p>
          <Link href="/admin/products/new" className="tracked mt-4 inline-block text-[11px] underline">
            Add your first product
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[var(--color-line)]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-[var(--color-muted)]">
                <th className="tracked px-4 py-3 text-[10px] font-normal">Product</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Category</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Price</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Stock</th>
                <th className="tracked px-4 py-3 text-[10px] font-normal">Status</th>
                <th className="tracked px-4 py-3 text-right text-[10px] font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-[var(--color-line)] last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-10 shrink-0 overflow-hidden bg-[var(--color-surface)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.images[0] ?? ""} alt="" className="h-full w-full object-cover" />
                      </div>
                      <span>{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-[var(--color-muted)]">{p.category}</td>
                  <td className="px-4 py-3">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={p.stock === 0 ? "text-red-500" : p.stock <= 5 ? "text-amber-600" : ""}>
                      {p.stock === 0 ? "Out of stock" : p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`tracked text-[10px] ${
                        p.active ? "text-green-400" : "text-[var(--color-muted)]"
                      }`}
                    >
                      {p.active ? "Active" : "Hidden"}
                      {p.featured ? " · Featured" : ""}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-4">
                      <Link href={`/admin/products/${p.id}/edit`} className="text-xs underline hover:text-[var(--color-muted)]">
                        Edit
                      </Link>
                      <DeleteProductButton id={p.id} />
                    </div>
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
