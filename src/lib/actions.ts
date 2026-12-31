"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "./db";
import { isAuthed } from "./auth";
import { logActivity } from "./analytics";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function uniqueSlug(name: string, ignoreId?: number) {
  const base = slugify(name) || "product";
  let slug = base;
  let n = 1;
  // keep trying until free
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing || existing.id === ignoreId) return slug;
    slug = `${base}-${++n}`;
  }
}

function csv(s: unknown): string[] {
  return String(s ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

function parseForm(fd: FormData) {
  const name = String(fd.get("name") ?? "").trim();
  const sizes = csv(fd.get("sizes"));
  const colors = csv(fd.get("colors"));
  const images = JSON.parse(String(fd.get("images") ?? "[]")) as string[];

  // Per-size stock, keyed by the current sizes only. When there are no sizes we
  // fall back to the flat `stock` field (One-Size products).
  let rawStock: Record<string, unknown> = {};
  try {
    const v = JSON.parse(String(fd.get("sizeStock") ?? "{}"));
    if (v && typeof v === "object" && !Array.isArray(v)) rawStock = v;
  } catch {}
  const sizeStockObj: Record<string, number> = {};
  for (const s of sizes) sizeStockObj[s] = Math.max(0, Math.floor(Number(rawStock[s]) || 0));

  const flatStock = Math.max(0, parseInt(String(fd.get("stock") ?? "0"), 10) || 0);
  const total = sizes.length
    ? Object.values(sizeStockObj).reduce((a, b) => a + b, 0)
    : flatStock;

  return {
    name,
    description: String(fd.get("description") ?? "").trim(),
    price: Math.max(0, Math.round(Number(fd.get("price")) || 0)), // whole currency units (see src/lib/money.ts)
    category: String(fd.get("category") ?? "all").trim() || "all",
    sizes: JSON.stringify(sizes),
    colors: JSON.stringify(colors),
    images: JSON.stringify(images),
    featured: fd.get("featured") === "on",
    active: fd.get("active") === "on",
    sizeStock: sizes.length ? JSON.stringify(sizeStockObj) : "{}",
    stock: total,
  };
}

export async function createProduct(fd: FormData) {
  if (!(await isAuthed())) throw new Error("Unauthorized");
  const data = parseForm(fd);
  if (!data.name) throw new Error("Name is required");
  const slug = await uniqueSlug(data.name);
  const created = await prisma.product.create({ data: { ...data, slug } });
  await logActivity("product.create", { target: `#${created.id} ${data.name}` });
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function updateProduct(id: number, fd: FormData) {
  if (!(await isAuthed())) throw new Error("Unauthorized");
  const data = parseForm(fd);
  if (!data.name) throw new Error("Name is required");
  const slug = await uniqueSlug(data.name, id);
  await prisma.product.update({ where: { id }, data: { ...data, slug } });
  await logActivity("product.update", { target: `#${id} ${data.name}` });
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function deleteProduct(id: number) {
  if (!(await isAuthed())) throw new Error("Unauthorized");
  await prisma.product.delete({ where: { id } });
  await logActivity("product.delete", { target: `#${id}` });
  revalidatePath("/", "layout");
}
