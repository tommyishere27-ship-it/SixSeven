import Link from "next/link";
import { getProducts, getCategories, stockForSize } from "@/lib/products";
import ProductCard from "@/components/product-card";

type Params = { category?: string; sort?: string; size?: string; color?: string };

const SORTS: { key: string; label: string }[] = [
  { key: "new", label: "Newest" },
  { key: "price-asc", label: "Price ↑" },
  { key: "price-desc", label: "Price ↓" },
];

// Build an href for the shop with one param toggled (clears it if already set).
function toggleHref(current: Params, key: keyof Params, value: string): string {
  const next: Params = { ...current };
  if (next[key] === value) delete next[key];
  else next[key] = value;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) {
    if (v && v !== "all" && !(k === "sort" && v === "new")) params.set(k, v);
  }
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  const { category = "all", sort = "new", size, color } = sp;

  const [all, categories] = await Promise.all([
    getProducts({ category }),
    getCategories(),
  ]);

  // Filter options from the current category's products.
  const sizeOptions = [...new Set(all.flatMap((p) => p.sizes))];
  const colorOptions = [...new Set(all.flatMap((p) => p.colors))];

  let products = all;
  if (size) products = products.filter((p) => stockForSize(p, size) > 0);
  if (color) products = products.filter((p) => p.colors.some((c) => c.toLowerCase() === color.toLowerCase()));
  if (sort === "price-asc") products = [...products].sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") products = [...products].sort((a, b) => b.price - a.price);

  const filters = ["all", ...categories.filter((c) => c !== "all")];
  const current: Params = { category, sort, size, color };
  const item = "tracked inline-block py-1.5 text-[11px] underline-offset-4 hover:text-[var(--color-paper)]";
  const on = "text-[var(--color-paper)] underline";
  const off = "text-[var(--color-muted)]";
  const group = "flex flex-wrap items-center gap-x-5 lg:flex-col lg:items-start";
  const groupTitle = "tracked mb-2 text-[11px]";

  // Rendered twice: collapsed on phones, as a sidebar on desktop.
  const filterGroups = (
    <>
      <div>
        <h2 className={groupTitle}>Category</h2>
        <div className={group}>
          {filters.map((c) => (
            <Link key={c} href={c === "all" ? "/shop" : `/shop?category=${c}`} className={`${item} ${category === c ? on : off}`}>
              {c}
            </Link>
          ))}
        </div>
      </div>

      <div>
        <h2 className={groupTitle}>Sort</h2>
        <div className={group}>
          {SORTS.map((s) => (
            <Link key={s.key} href={toggleHref({ ...current, sort: "new" }, "sort", s.key)} className={`${item} ${sort === s.key ? on : off}`}>
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {sizeOptions.length > 0 && (
        <div>
          <h2 className={groupTitle}>Size</h2>
          <div className="flex flex-wrap gap-1.5">
            {sizeOptions.map((s) => (
              <Link
                key={s}
                href={toggleHref(current, "size", s)}
                className={`min-w-10 border px-2 py-2 text-center text-[11px] ${
                  size === s
                    ? "border-[var(--color-paper)] bg-[var(--color-paper)] text-[var(--color-ink)]"
                    : "border-[var(--color-line)] hover:border-[var(--color-paper)]"
                }`}
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      )}

      {colorOptions.length > 0 && (
        <div>
          <h2 className={groupTitle}>Colour</h2>
          <div className={group}>
            {colorOptions.map((c) => (
              <Link
                key={c}
                href={toggleHref(current, "color", c)}
                className={`${item} ${color?.toLowerCase() === c.toLowerCase() ? on : off}`}
              >
                <span className="mr-2 inline-block h-3 w-3 border border-[var(--color-line)] align-[-2px]" style={{ background: c.toLowerCase() }} />
                {c}
              </Link>
            ))}
          </div>
        </div>
      )}

      {(size || color || sort !== "new") && (
        <Link href={category === "all" ? "/shop" : `/shop?category=${category}`} className="tracked inline-block text-[11px] text-[var(--color-accent)] underline underline-offset-4">
          Clear filters
        </Link>
      )}
    </>
  );

  return (
    <div>
      <div className="bg-[var(--color-paper)] px-4 py-16 text-center text-[var(--color-ink)]">
        <h1 className="display text-3xl">{category === "all" ? "Shop All" : category}</h1>
        <p className="mt-3 text-xs tracking-wider text-white/60">
          {products.length} {products.length === 1 ? "piece" : "pieces"}
        </p>
      </div>

      <div className="grid gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[180px_1fr] lg:gap-12 lg:py-14">
        <details className="border-y border-[var(--color-line)] lg:hidden">
          <summary className="tracked cursor-pointer py-4 text-xs">Filter &amp; sort</summary>
          <div className="space-y-6 pb-6">{filterGroups}</div>
        </details>
        <aside aria-label="Filters" className="hidden space-y-6 lg:sticky lg:top-24 lg:block lg:self-start">
          {filterGroups}
        </aside>

        {products.length === 0 ? (
          <p className="py-20 text-center text-sm text-[var(--color-muted)]">No products match these filters.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
