import { prisma } from "./db";
import type { Product as DbProduct } from "@prisma/client";
import { formatMoney } from "./money";

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number; // whole currency units (see src/lib/money.ts)
  category: string;
  sizes: string[];
  colors: string[];
  images: string[];
  featured: boolean;
  active: boolean;
  sizeStock: Record<string, number>; // {} when stock is tracked flat
  stock: number; // total available (derived from sizeStock when present)
};

function parseList(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

function parseStockMap(json: string): Record<string, number> {
  try {
    const v = JSON.parse(json);
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: Record<string, number> = {};
    for (const [k, n] of Object.entries(v)) out[k] = Math.max(0, Math.floor(Number(n) || 0));
    return out;
  } catch {
    return {};
  }
}

export function toProduct(p: DbProduct): Product {
  const sizeStock = parseStockMap(p.sizeStock);
  const hasSizeStock = Object.keys(sizeStock).length > 0;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
    sizes: parseList(p.sizes),
    colors: parseList(p.colors),
    images: parseList(p.images),
    featured: p.featured,
    active: p.active,
    sizeStock,
    stock: hasSizeStock
      ? Object.values(sizeStock).reduce((a, b) => a + b, 0)
      : p.stock,
  };
}

export { stockForSize } from "./stock";

export function formatPrice(amount: number): string {
  return formatMoney(amount);
}

export async function getProducts(opts?: { category?: string; includeInactive?: boolean }) {
  const rows = await prisma.product.findMany({
    where: {
      active: opts?.includeInactive ? undefined : true,
      category: opts?.category && opts.category !== "all" ? opts.category : undefined,
    },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toProduct);
}

export async function getFeatured() {
  const rows = await prisma.product.findMany({
    where: { active: true, featured: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string) {
  const p = await prisma.product.findUnique({ where: { slug } });
  return p ? toProduct(p) : null;
}

export async function getCategories() {
  const rows = await prisma.product.findMany({
    where: { active: true },
    select: { category: true },
    distinct: ["category"],
  });
  return rows.map((r) => r.category).filter(Boolean);
}
