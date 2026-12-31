// Pure stock helpers — no DB import, safe to use in client components.

// How many of a given size are available. Falls back to total stock for
// One-Size / legacy products that don't track stock per size.
export function stockForSize(
  product: { sizeStock: Record<string, number>; stock: number },
  size: string,
): number {
  return Object.keys(product.sizeStock).length
    ? product.sizeStock[size] ?? 0
    : product.stock;
}
