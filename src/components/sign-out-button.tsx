"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
      className="tracked text-[11px] text-[var(--color-muted)] underline hover:text-[var(--color-paper)]"
    >
      Sign Out
    </button>
  );
}
