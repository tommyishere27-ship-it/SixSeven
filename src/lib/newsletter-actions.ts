"use server";

import { prisma } from "./db";

export type SubscribeState = { ok?: boolean; error?: string };

// Basic shape check; the real validation is the DB unique constraint + upsert.
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function subscribe(_prev: SubscribeState, fd: FormData): Promise<SubscribeState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };
  try {
    // Upsert so a repeat signup is a no-op success, not a unique-constraint error.
    await prisma.subscriber.upsert({ where: { email }, create: { email }, update: {} });
  } catch {
    return { error: "Something went wrong. Please try again." };
  }
  return { ok: true };
}
