"use client";

import Link from "next/link";
import { useCart } from "./cart";

import { formatMoney } from "@/lib/money";

export default function CartDrawer() {
  const { items, subtotal, open, setOpen, setQty, remove } = useCart();

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/60 hover-fade ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[var(--color-line)] bg-[var(--color-ink)] transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Shopping bag"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-line)] px-6 py-5">
          <h2 className="tracked text-sm">Your Bag</h2>
          <button onClick={() => setOpen(false)} className="tracked text-xs text-[var(--color-muted)] hover:text-[var(--color-paper)] hover-fade">
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-[var(--color-muted)]">
              Your bag is empty.
            </p>
          ) : (
            <ul>
              {items.map((i) => (
                <li
                  key={`${i.productId}-${i.size}-${i.color}`}
                  className="flex gap-4 border-b border-[var(--color-line)] px-6 py-5"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden bg-[var(--color-surface)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="text-sm hover:underline">
                      {i.name}
                    </Link>
                    <span className="mt-1 text-xs text-[var(--color-muted)]">
                      Size {i.size}
                      {i.color ? ` · ${i.color}` : ""}
                    </span>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-[var(--color-line)]">
                        <button
                          onClick={() => setQty(i.productId, i.size, i.color, i.qty - 1)}
                          className="px-2 py-1 text-sm hover:bg-[var(--color-surface)]"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{i.qty}</span>
                        <button
                          onClick={() => setQty(i.productId, i.size, i.color, i.qty + 1)}
                          className="px-2 py-1 text-sm hover:bg-[var(--color-surface)]"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm">{formatMoney(i.price * i.qty)}</span>
                        <button
                          onClick={() => remove(i.productId, i.size, i.color)}
                          className="text-xs text-[var(--color-muted)] underline hover:text-[var(--color-paper)]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[var(--color-line)] px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="tracked text-xs text-[var(--color-muted)]">Subtotal</span>
              <span className="text-sm">{formatMoney(subtotal)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className="tracked block w-full bg-[var(--color-accent)] py-4 text-center text-xs text-white hover:opacity-90 hover-fade"
            >
              Checkout
            </Link>
            <p className="mt-3 text-center text-[11px] text-[var(--color-muted)]">
              Shipping &amp; taxes calculated at checkout.
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
