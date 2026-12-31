import Link from "next/link";
import { getFeatured, getProducts, type Product } from "@/lib/products";
import ProductCard from "@/components/product-card";

// Placeholder photos hotlinked from Unsplash. Put your own in /public and point these at them.
const PHOTOS = {
  hero: "https://images.unsplash.com/photo-1721713168896-11db10d9740b?q=80&w=2000&auto=format&fit=crop",
  tees: "https://images.unsplash.com/photo-1778759335271-91d85dacaf96?q=80&w=1200&auto=format&fit=crop",
  hoodies: "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?q=80&w=1200&auto=format&fit=crop",
};

function ProductRow({ title, products }: { title: string; products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="px-4 py-20 sm:px-8">
      <h2 className="display mb-12 text-center text-xl">{title}</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <div className="mt-14 text-center">
        <Link href="/shop" className="btn">
          Shop All
        </Link>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const featured = await getFeatured();
  const latest = (await getProducts()).slice(0, 8);

  return (
    <div>
      {/* Hero: slides up under the see-through header */}
      <section className="relative -mt-[65px] flex h-svh min-h-[560px] items-end justify-center overflow-hidden bg-black text-center text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={PHOTOS.hero}
          alt=""
          className="absolute inset-0 h-full w-full object-cover brightness-75 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/75" />
        <div className="relative px-4 pb-10">
          <p className="tracked rise text-[11px]">New collection</p>
          <h1 className="display rise mt-4 text-3xl sm:text-4xl" style={{ animationDelay: "0.08s" }}>
            Worn Loud.
          </h1>
          <a
            href="#shop"
            aria-label="Skip to products"
            className="rise mt-8 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-black"
            style={{ animationDelay: "0.16s" }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
              <path d="M4 8l8 8 8-8" />
            </svg>
          </a>
        </div>
      </section>

      <div id="shop" className="scroll-mt-16">
        <ProductRow title="Featured" products={featured} />
      </div>

      {/* Category split */}
      <section aria-label="Shop by category" className="grid md:grid-cols-2">
        {[
          { cat: "tees", label: "Tees", img: PHOTOS.tees },
          { cat: "hoodies", label: "Hoodies", img: PHOTOS.hoodies },
        ].map((c) => (
          <Link key={c.cat} href={`/shop?category=${c.cat}`} className="group relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="tracked relative bg-white px-10 py-8 text-xs text-black transition-colors duration-300 group-hover:bg-[var(--color-accent)] group-hover:text-white">
              {c.label}
            </span>
          </Link>
        ))}
      </section>

      {/* Brand band */}
      <section className="overflow-hidden bg-[var(--color-paper)] px-4 py-24 text-center text-[var(--color-ink)]">
        <p aria-hidden className="wordmark text-[42vw] text-[var(--color-accent)] md:text-[22rem]">
          <span className="six">6</span>
          <span className="seven">7</span>
        </p>
        <h2 className="display mt-12 text-xl sm:text-2xl">Six. Seven. No in between.</h2>
        <Link href="/shop" className="btn btn-accent mt-8">
          See Everything
        </Link>
      </section>

      <ProductRow title="Latest" products={latest} />
    </div>
  );
}
