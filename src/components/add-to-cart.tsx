"use client";

import { useState } from "react";
import { useCart } from "./cart";
import SizeChart from "./size-chart";
import { trackEvent } from "@/lib/track";
import { stockForSize } from "@/lib/stock";
import type { Product } from "@/lib/products";

export default function AddToCart({ product }: { product: Product }) {
  const { add, setOpen } = useCart();
  const hasRealSizes = product.sizes.length > 0;
  const sizes = hasRealSizes ? product.sizes : ["One Size"];
  const colors = product.colors;

  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const [color, setColor] = useState<string | null>(colors.length === 1 ? colors[0] : null);
  const [error, setError] = useState<string | null>(null);

  const soldOut = product.stock <= 0;
  const sizeLeft = size ? stockForSize(product, size) : 0;

  function handleAdd() {
    if (soldOut) return;
    if (!size) return setError("Please select a size.");
    if (colors.length > 0 && !color) return setError("Please select a colour.");
    if (stockForSize(product, size) <= 0) return setError("That size is sold out.");
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      size,
      color: color ?? "",
    });
    trackEvent("add_to_cart", { productId: product.id, name: product.name, price: product.price });
    setOpen(true);
  }

  return (
    <div>
      {colors.length > 0 && (
        <div className="mb-6">
          <div className="tracked mb-3 text-[11px] text-[var(--color-muted)]">
            Colour{color ? <span className="ml-2 normal-case tracking-normal text-[var(--color-paper)]">{color}</span> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setError(null);
                }}
                title={c}
                aria-label={c}
                className={`h-8 w-8 border hover-fade ${
                  color === c ? "ring-2 ring-[var(--color-paper)] ring-offset-2 ring-offset-[var(--color-ink)]" : "border-[var(--color-line)]"
                }`}
                style={{ background: c.toLowerCase() }}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <span className="tracked text-[11px] text-[var(--color-muted)]">Size</span>
          {hasRealSizes && <SizeChart />}
        </div>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const out = hasRealSizes && stockForSize(product, s) <= 0;
            return (
              <button
                key={s}
                disabled={out}
                onClick={() => {
                  setSize(s);
                  setError(null);
                }}
                className={`min-w-12 border px-4 py-2 text-sm hover-fade ${
                  out
                    ? "cursor-not-allowed border-[var(--color-line)] text-[var(--color-muted)] line-through opacity-50"
                    : size === s
                      ? "border-[var(--color-paper)] bg-[var(--color-paper)] text-[var(--color-ink)]"
                      : "border-[var(--color-line)] hover:border-[var(--color-paper)]"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
        {error && <p className="mt-2 text-xs text-[var(--color-accent)]">{error}</p>}
      </div>

      {soldOut ? (
        <button
          disabled
          className="tracked w-full cursor-not-allowed bg-[var(--color-line)] py-4 text-xs text-[var(--color-muted)]"
        >
          Sold Out
        </button>
      ) : (
        <>
          {size && sizeLeft > 0 && sizeLeft <= 5 && (
            <p className="mb-3 text-xs text-[var(--color-accent)]">Only {sizeLeft} left</p>
          )}
          <button
            onClick={handleAdd}
            className="tracked w-full bg-[var(--color-accent)] py-4 text-xs text-white hover:opacity-90 hover-fade"
          >
            Add to Bag
          </button>
        </>
      )}
    </div>
  );
}
