import { formatMoney } from "./money";

// The WhatsApp number that receives orders: country code first, digits only
// (e.g. 94771234567).
export const WHATSAPP_NUMBER = "94706640845";

type OrderForMessage = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  postalCode: string;
  country: string;
  subtotal: number;
  items: { name: string; size: string; color: string; qty: number; price: number }[];
};

export function whatsappOrderUrl(o: OrderForMessage) {
  const text = [
    `Hi SixSeven! I'd like to order (#${o.id.slice(-8).toUpperCase()}):`,
    "",
    ...o.items.map(
      (i) => `${i.qty} x ${i.name} (${[i.size, i.color].filter(Boolean).join(", ")}) - ${formatMoney(i.price * i.qty)}`,
    ),
    "",
    `Total: ${formatMoney(o.subtotal)}`,
    "",
    "Deliver to:",
    o.fullName,
    o.phone,
    [o.line1, o.line2, o.city, o.postalCode, o.country].filter(Boolean).join(", "),
  ].join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
