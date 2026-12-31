"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "./cart";
import { placeOrder } from "@/lib/order-actions";

import { formatMoney } from "@/lib/money";

type Profile = {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export default function CheckoutSummary({ profile, email }: { profile: Profile; email: string }) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setPending(true);
    setError("");
    const res = await placeOrder(items.map((i) => ({ productId: i.productId, size: i.size, color: i.color, qty: i.qty })));
    if (res.ok) {
      clear();
      router.push(`/checkout/confirmation/${res.orderId}`);
    } else {
      setError(res.error);
      setPending(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm text-[var(--color-muted)]">Your bag is empty.</p>
        <Link href="/shop" className="tracked mt-4 inline-block text-[11px] underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 md:grid-cols-[1fr_380px]">
      {/* Delivery details */}
      <div>
        <div className="mb-8 flex items-center justify-between">
          <h2 className="display text-2xl">Delivery</h2>
          <Link href="/account" className="tracked text-[11px] text-[var(--color-muted)] underline hover:text-[var(--color-paper)]">
            Edit
          </Link>
        </div>
        <div className="space-y-1 border border-[var(--color-line)] p-6 text-sm">
          <p className="font-medium">{profile.fullName}</p>
          <p className="text-[var(--color-muted)]">{profile.line1}</p>
          {profile.line2 && <p className="text-[var(--color-muted)]">{profile.line2}</p>}
          <p className="text-[var(--color-muted)]">
            {profile.city}
            {profile.region ? `, ${profile.region}` : ""} {profile.postalCode}
          </p>
          <p className="text-[var(--color-muted)]">{profile.country}</p>
          <div className="mt-3 border-t border-[var(--color-line)] pt-3">
            <p className="text-[var(--color-muted)]">{profile.phone}</p>
            <p className="text-[var(--color-muted)]">{email}</p>
          </div>
        </div>
      </div>

      {/* Order summary */}
      <div>
        <h2 className="display mb-8 text-2xl">Your Order</h2>
        <ul className="mb-6 space-y-4">
          {items.map((i) => (
            <li key={`${i.productId}-${i.size}-${i.color}`} className="flex gap-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden bg-[var(--color-surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 justify-between text-sm">
                <div>
                  <p>{i.name}</p>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    Size {i.size}
                    {i.color ? ` · ${i.color}` : ""} · Qty {i.qty}
                  </p>
                </div>
                <span>{formatMoney(i.price * i.qty)}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-[var(--color-line)] py-4 text-sm">
          <span className="tracked text-[11px] text-[var(--color-muted)]">Subtotal</span>
          <span>{formatMoney(subtotal)}</span>
        </div>
        {error && <p className="mb-3 text-center text-xs text-red-500">{error}</p>}
        <button
          onClick={submit}
          disabled={pending}
          className="tracked w-full bg-[var(--color-paper)] py-4 text-xs text-[var(--color-ink)] hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Placing Order…" : "Place Order"}
        </button>
        <p className="mt-3 text-center text-[11px] text-[var(--color-muted)]">
          Online payment is coming soon. For now your order is recorded and we&rsquo;ll contact you to arrange payment before dispatch.
        </p>
      </div>
    </div>
  );
}
