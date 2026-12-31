"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "./auth";

export async function loginAction(fd: FormData) {
  const res = await signIn(String(fd.get("password") ?? ""));
  redirect(res === "ok" ? "/admin" : `/admin/login?error=${res}`);
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}
