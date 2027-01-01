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

const TOKEN = process.env.WHATSAPP_TOKEN;
const SENDER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

// With both set, orders are messaged to the store automatically. Without them
// (or if Meta refuses), checkout opens WhatsApp for the customer to send.
export const AUTO_SEND = Boolean(TOKEN && SENDER_ID);

// Sends the approved `new_order` template (its text is in DEPLOY.md). True means
// Meta accepted the message, not that the phone has received it.
export async function sendOrderToStore(o: OrderForMessage): Promise<{ sent: boolean; error?: string }> {
  if (!AUTO_SEND) return { sent: false };
  // Template values can't hold line breaks and the whole message is capped at
  // 1024 characters. A cut ends in "…": the full order is in /admin.
  const fit = (v: string, max: number) => {
    const t = v.replace(/\s+/g, " ").trim();
    return t.length > max ? `${t.slice(0, max - 1)}…` : t;
  };
  const values = [
    `#${o.id.slice(-8).toUpperCase()}`,
    fit(o.items.map((i) => `${i.qty} x ${i.name} (${[i.size, i.color].filter(Boolean).join(", ")})`).join("; "), 350),
    formatMoney(o.subtotal),
    fit(o.fullName, 60),
    fit(o.phone, 30),
    fit([o.line1, o.line2, o.city, o.postalCode, o.country].filter(Boolean).join(", "), 300),
  ];
  try {
    const res = await fetch(`https://graph.facebook.com/v27.0/${SENDER_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: WHATSAPP_NUMBER,
        type: "template",
        template: {
          name: "new_order",
          language: { code: "en" },
          components: [
            {
              type: "body",
              parameters: values.map((v) => ({ type: "text", text: v })),
            },
          ],
        },
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) return { sent: true };
    const body = await res.json().catch(() => null);
    return { sent: false, error: body?.error?.message ?? `HTTP ${res.status}` };
  } catch (e) {
    return { sent: false, error: e instanceof Error ? e.message : "Request failed" };
  }
}
