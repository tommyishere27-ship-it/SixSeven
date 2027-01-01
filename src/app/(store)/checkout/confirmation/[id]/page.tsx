import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import OpenWhatsApp from "@/components/open-whatsapp";
import { prisma } from "@/lib/db";
import { whatsappOrderUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

import { formatMoney } from "@/lib/money";

export default async function ConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Only the browser that placed the order may see its address.
  const [allowedId, sent] = (await cookies()).get("last_order")?.value.split(".") ?? [];
  if (allowedId !== id) notFound();

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <p className="tracked text-[11px] text-[var(--color-muted)]">Order saved</p>
      <h1 className="display mt-2 text-4xl">Thank you, {order.fullName.split(" ")[0]}.</h1>
      <p className="mt-4 text-sm text-[var(--color-muted)]">
        Your order <span className="font-mono text-[var(--color-paper)]">#{order.id.slice(-8).toUpperCase()}</span>{" "}
        {sent
          ? `is in. We’ll message you on WhatsApp at ${order.phone} to arrange payment and delivery.`
          : "is saved and WhatsApp is opening with it typed out. Press send there and we’ll arrange payment and delivery with you."}
      </p>
      {!sent && <OpenWhatsApp url={whatsappOrderUrl(order)} />}

      <div className="mt-10 border border-[var(--color-line)] p-6">
        <ul className="space-y-4">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between text-sm">
              <div>
                <p>{i.name}</p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Size {i.size}
                  {i.color ? ` · ${i.color}` : ""} · Qty {i.qty}
                </p>
              </div>
              <span>{formatMoney(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-between border-t border-[var(--color-line)] pt-4 text-sm">
          <span className="tracked text-[11px] text-[var(--color-muted)]">Total</span>
          <span>{formatMoney(order.subtotal)}</span>
        </div>
      </div>

      <div className="mt-8 border border-[var(--color-line)] p-6 text-sm">
        <p className="tracked mb-3 text-[11px] text-[var(--color-muted)]">Shipping to</p>
        <p className="font-medium">{order.fullName}</p>
        <p className="text-[var(--color-muted)]">{order.line1}</p>
        {order.line2 && <p className="text-[var(--color-muted)]">{order.line2}</p>}
        <p className="text-[var(--color-muted)]">
          {order.city}
          {order.region ? `, ${order.region}` : ""} {order.postalCode}
        </p>
        <p className="text-[var(--color-muted)]">{order.country}</p>
      </div>

      <Link href="/shop" className="tracked mt-10 inline-block text-[11px] underline">
        Continue shopping
      </Link>
    </div>
  );
}
