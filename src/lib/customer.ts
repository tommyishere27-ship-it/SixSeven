import { neonAuth } from "./neon-auth";
import { prisma } from "./db";

export async function getSessionUser() {
  const { data: session } = await neonAuth.getSession();
  return session?.user ?? null;
}

export async function getCustomer() {
  const user = await getSessionUser();
  if (!user) return null;
  const profile = await prisma.customerProfile.findUnique({ where: { userId: user.id } });
  return { user, profile };
}

export function profileComplete(p: { fullName?: string; phone?: string; line1?: string; city?: string; postalCode?: string; country?: string } | null) {
  return !!(p && p.fullName && p.phone && p.line1 && p.city && p.postalCode && p.country);
}
