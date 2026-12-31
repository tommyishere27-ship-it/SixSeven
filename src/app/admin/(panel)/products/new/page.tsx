import ProductForm from "@/components/product-form";
import { createProduct } from "@/lib/actions";

export default function NewProductPage() {
  return (
    <div>
      <h1 className="mb-8 text-2xl font-semibold">Add Product</h1>
      <ProductForm action={createProduct} submitLabel="Create Product" />
    </div>
  );
}
