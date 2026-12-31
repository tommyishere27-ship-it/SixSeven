// Shared order constants. Kept out of order-actions.ts because a "use server"
// module may only export async functions, not values.
export const ORDER_STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
