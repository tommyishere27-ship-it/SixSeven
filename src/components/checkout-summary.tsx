"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "./cart";
import { placeOrder } from "@/lib/order-actions";

import { formatMoney } from "@/lib/money";

const inputClass =
  "w-full border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-paper)]";

function Field({ label, ...input }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="tracked mb-2 block text-[11px] text-[var(--color-muted)]">
        {label}
        {input.required ? " *" : ""}
      </span>
      <input maxLength={200} className={inputClass} {...input} />
    </label>
  );
}

export default function CheckoutSummary({ autoSend }: { autoSend: boolean }) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (name: string) => String(f.get(name) ?? "");
    setPending(true);
    setError("");
    const res = await placeOrder(
      items.map((i) => ({ productId: i.productId, size: i.size, color: i.color, qty: i.qty })),
      {
        fullName: text("fullName"),
        phone: text("phone"),
        line1: text("line1"),
        line2: text("line2"),
        city: text("city"),
        postalCode: text("postalCode"),
        country: text("country"),
      },
    );
    if (res.ok) {
      clear();
      router.push(`/checkout/confirmation/${res.orderId}${res.sent ? "" : "?open=1"}`);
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
    <form onSubmit={submit} className="grid gap-12 md:grid-cols-[1fr_380px]">
      {/* Delivery details */}
      <div>
        <h2 className="display mb-8 text-2xl">Delivery</h2>
        <div className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Full Name" name="fullName" autoComplete="name" required />
            <Field label="WhatsApp Number" name="phone" type="tel" autoComplete="tel" placeholder="077 123 4567" required />
          </div>
          <Field label="Address Line 1" name="line1" autoComplete="address-line1" required />
          <Field label="Address Line 2" name="line2" autoComplete="address-line2" />
          <div className="grid gap-6 sm:grid-cols-3">
            <Field label="City" name="city" autoComplete="address-level2" required />
            <Field label="Postal Code" name="postalCode" autoComplete="postal-code" />
            <Field label="Country" name="country" autoComplete="country-name" defaultValue="Sri Lanka" required />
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
        {error && <p role="alert" className="mb-3 text-center text-xs text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="tracked w-full bg-[var(--color-paper)] py-4 text-xs text-[var(--color-ink)] hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Placing Order…" : "Order on WhatsApp"}
        </button>
        <p className="mt-3 text-center text-[11px] text-[var(--color-muted)]">
          No account needed.{" "}
          {autoSend
            ? "We’ll message you on WhatsApp to arrange payment and delivery."
            : "WhatsApp opens with your order typed out. Press send and we’ll arrange payment and delivery there."}
        </p>
      </div>
    </form>
  );
}
