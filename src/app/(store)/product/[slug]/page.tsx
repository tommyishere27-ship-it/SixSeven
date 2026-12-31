import { notFound } from "next/navigation";
import { getProductBySlug, getProducts, formatPrice } from "@/lib/products";
import ProductGallery from "@/components/product-gallery";
import AddToCart from "@/components/add-to-cart";
import ProductCard from "@/components/product-card";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.active) notFound();

  const related = (await getProducts({ category: product.category }))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <ProductGallery images={product.images} name={product.name} />

        <div className="md:sticky md:top-24 md:self-start">
          <p className="tracked text-[11px] capitalize text-[var(--color-muted)]">
            {product.category}
          </p>
          <h1 className="display mt-2 text-2xl leading-snug sm:text-3xl">{product.name}</h1>
          <p className="mt-3 text-lg text-[var(--color-muted)]">{formatPrice(product.price)}</p>

          <div className="my-8 h-px bg-[var(--color-line)]" />

          <AddToCart product={product} />

          {product.description && (
            <div className="mt-10">
              <h2 className="tracked mb-3 text-[11px] text-[var(--color-muted)]">Details</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--color-muted)]">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24 mb-8">
          <h2 className="display mb-10 text-center text-xl">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
