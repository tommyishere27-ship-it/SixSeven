import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";

export default function ProductCard({ product }: { product: Product }) {
  const img = product.images[0] ?? "";
  const hover = product.images[1];
  return (
    <Link href={`/product/${product.slug}`} className="group block text-center">
      <div className="relative aspect-[4/5] overflow-hidden bg-[var(--color-surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={product.name} className="h-full w-full object-cover" />
        {hover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hover}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        {product.stock === 0 && (
          <span className="tracked absolute left-0 top-0 bg-[var(--color-paper)] px-3 py-1.5 text-[10px] text-[var(--color-ink)]">
            Sold Out
          </span>
        )}
      </div>
      <h3 className="tracked mt-5 text-xs group-hover:underline group-hover:underline-offset-4">{product.name}</h3>
      <p className="mt-2 text-xs tracking-wider text-[var(--color-muted)]">{formatPrice(product.price)}</p>
      {product.colors.length > 0 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {product.colors.slice(0, 5).map((c) => (
            <span
              key={c}
              title={c}
              className="h-3.5 w-3.5 border border-[var(--color-line)]"
              style={{ background: c.toLowerCase() }}
            />
          ))}
          {product.colors.length > 5 && (
            <span className="text-[10px] text-[var(--color-muted)]">+{product.colors.length - 5}</span>
          )}
        </div>
      )}
    </Link>
  );
}
