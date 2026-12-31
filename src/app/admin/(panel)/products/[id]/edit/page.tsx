import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { toProduct } from "@/lib/products";
import { updateProduct } from "@/lib/actions";
import ProductForm from "@/components/product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await prisma.product.findUnique({ where: { id: Number(id) } });
  if (!row) notFound();
  const product = toProduct(row);
  const action = updateProduct.bind(null, product.id);

  return (
    <div>
      <h1 className="mb-8 text-2xl font-semibold">Edit Product</h1>
      <ProductForm
        action={action}
        submitLabel="Save Changes"
        initial={{
          name: product.name,
          description: product.description,
          priceLKR: String(product.price),
          category: product.category,
          sizes: product.sizes.join(", "),
          colors: product.colors.join(", "),
          images: product.images,
          featured: product.featured,
          active: product.active,
          sizeStock: product.sizeStock,
          stock: String(product.stock),
        }}
      />
    </div>
  );
}
