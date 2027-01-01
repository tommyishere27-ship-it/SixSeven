"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { prisma } from "./db";
import { isAuthed } from "./auth";
import { ORDER_STATUSES } from "./orders";
import { sendOrderToStore } from "./whatsapp";
import { ipFrom, logEvent, logActivity } from "./analytics";

type Line = { productId: number; size: string; color?: string; qty: number };
type Details = {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  postalCode: string;
  country: string;
};
type Result = { ok: true; orderId: string; sent: boolean } | { ok: false; error: string };

function hasSizeStock(json: string): boolean {
  try {
    const v = JSON.parse(json);
    return !!v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length > 0;
  } catch {
    return false;
  }
}

// Ordering is open to anyone, so cap how fast one address can reserve stock.
// shortcut: the cap is high because phones on one mobile network can share an
// IP; add bot protection if fake orders become a problem.
const MAX_ORDERS_PER_HOUR = 20;

export async function placeOrder(lines: Line[], details: Details): Promise<Result> {
  const field = (v: unknown) => String(v ?? "").trim().slice(0, 200);
  const delivery = {
    fullName: field(details?.fullName),
    phone: field(details?.phone),
    line1: field(details?.line1),
    line2: field(details?.line2),
    city: field(details?.city),
    postalCode: field(details?.postalCode),
    country: field(details?.country),
  };
  if (!delivery.fullName || !delivery.line1 || !delivery.city || !delivery.country) {
    return { ok: false, error: "Please fill in your delivery details." };
  }
  if (delivery.phone.replace(/\D/g, "").length < 9) {
    return { ok: false, error: "Please enter a valid WhatsApp number." };
  }

  const ip = ipFrom(await headers());
  if (ip) {
    const recent = await prisma.activityLog.count({
      where: { action: "order.placed", ip, createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } },
    });
    if (recent >= MAX_ORDERS_PER_HOUR) {
      return { ok: false, error: "Too many orders just now. Please try again later." };
    }
  }

  const clean = (lines ?? []).filter((l) => Number.isInteger(l.productId) && Number.isInteger(l.qty) && l.qty > 0);
  if (clean.length === 0) return { ok: false, error: "Your bag is empty." };

  // Prices and names come from the DB, never from the client.
  const products = await prisma.product.findMany({
    where: { id: { in: clean.map((l) => l.productId) } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const items: { productId: number; name: string; price: number; size: string; color: string; qty: number }[] = [];
  for (const l of clean) {
    const p = byId.get(l.productId);
    if (!p || !p.active) return { ok: false, error: "A product in your bag is no longer available." };
    items.push({ productId: p.id, name: p.name, price: p.price, size: String(l.size ?? ""), color: String(l.color ?? ""), qty: l.qty });
  }
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);

  // Products that track stock per size get a guarded per-size decrement;
  // the rest (One-Size / legacy) use the flat product stock. shortcut: stock is
  // not tracked per colour — upgrade to a variant table if colours sell out
  // independently.
  const flatNeed = new Map<number, number>();
  const sizedLines: { productId: number; size: string; qty: number }[] = [];
  for (const i of items) {
    const p = byId.get(i.productId)!;
    if (hasSizeStock(p.sizeStock)) sizedLines.push({ productId: i.productId, size: i.size, qty: i.qty });
    else flatNeed.set(i.productId, (flatNeed.get(i.productId) ?? 0) + i.qty);
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      for (const [productId, qty] of flatNeed) {
        const r = await tx.product.updateMany({
          where: { id: productId, active: true, stock: { gte: qty } },
          data: { stock: { decrement: qty } },
        });
        if (r.count === 0) {
          throw new Error(`${byId.get(productId)?.name ?? "An item"} is out of stock.`);
        }
      }
      for (const l of sizedLines) {
        // Atomic: only decrements when that size still has enough on hand.
        const n = await tx.$executeRaw`
          UPDATE "Product"
          SET "sizeStock" = jsonb_set("sizeStock"::jsonb, ARRAY[${l.size}], to_jsonb((("sizeStock"::jsonb ->> ${l.size})::int - ${l.qty})))::text
          WHERE id = ${l.productId} AND active = true AND (("sizeStock"::jsonb ->> ${l.size})::int) >= ${l.qty}
        `;
        if (n === 0) {
          const name = byId.get(l.productId)?.name ?? "An item";
          throw new Error(`${name} (size ${l.size}) is out of stock.`);
        }
      }
      return tx.order.create({
        data: {
          userId: "guest", // no customer accounts
          ...delivery,
          subtotal,
          items: { create: items },
        },
        include: { items: true },
      });
    });
    await logEvent("order_placed", {
      path: "/checkout",
      value: subtotal,
      meta: { orderId: order.id, items: items.length },
    });
    await logActivity("order.placed", { actor: "customer", target: order.id });
    const { sent, error } = await sendOrderToStore(order);
    if (error) await logActivity("order.whatsapp_failed", { actor: "system", target: order.id, detail: error });
    // Lets only this browser open the confirmation, which shows the address.
    (await cookies()).set("last_order", sent ? `${order.id}.sent` : order.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/checkout",
      maxAge: 60 * 60 * 24 * 7,
    });
    return { ok: true, orderId: order.id, sent };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not place your order." };
  }
}

// Admin: move an order along. Cancelling does NOT restock (restock-on-cancel is
// a separate pass) — adjust stock by hand if you cancel.
export async function updateOrderStatus(fd: FormData) {
  if (!(await isAuthed())) throw new Error("Unauthorized");
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    throw new Error("Invalid status");
  }
  await prisma.order.update({ where: { id }, data: { status } });
  await logActivity("order.status", { target: id, detail: status });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}
