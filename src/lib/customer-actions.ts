"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "./db";
import { neonAuth } from "./neon-auth";

export async function saveProfile(fd: FormData) {
  const { data: session } = await neonAuth.getSession();
  const user = session?.user;
  if (!user) throw new Error("Unauthorized");

  const data = {
    email: user.email ?? "",
    fullName: String(fd.get("fullName") ?? "").trim(),
    phone: String(fd.get("phone") ?? "").trim(),
    line1: String(fd.get("line1") ?? "").trim(),
    line2: String(fd.get("line2") ?? "").trim(),
    city: String(fd.get("city") ?? "").trim(),
    region: String(fd.get("region") ?? "").trim(),
    postalCode: String(fd.get("postalCode") ?? "").trim(),
    country: String(fd.get("country") ?? "").trim(),
  };
  if (!data.fullName || !data.phone || !data.line1 || !data.city || !data.postalCode || !data.country) {
    throw new Error("Please fill in all required fields.");
  }

  await prisma.customerProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });

  revalidatePath("/checkout");
  revalidatePath("/account");
  const to = String(fd.get("redirectTo") ?? "/account");
  redirect(to.startsWith("/") ? to : "/account");
}
