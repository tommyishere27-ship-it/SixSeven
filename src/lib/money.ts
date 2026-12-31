// Store currency — single source of truth. Change CURRENCY / LOCALE here, or
// override at build time with NEXT_PUBLIC_CURRENCY / NEXT_PUBLIC_CURRENCY_LOCALE.
// Prices are stored as whole currency units (no cents/minor units).
export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY ?? "LKR";
const LOCALE = process.env.NEXT_PUBLIC_CURRENCY_LOCALE ?? "en-US";

export function formatMoney(amount: number): string {
  return `${CURRENCY} ${amount.toLocaleString(LOCALE)}`;
}
