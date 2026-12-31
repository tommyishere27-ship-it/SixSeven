"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "@/lib/newsletter-actions";

export default function NewsletterForm() {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, {});

  if (state.ok) {
    return <p className="text-sm text-white/60">Thanks — you&apos;re on the list.</p>;
  }

  return (
    <form action={action}>
      <div className="flex border border-white/30">
        <input
          name="email"
          type="email"
          required
          aria-label="Email address"
          placeholder="Email"
          className="w-full bg-transparent px-3 py-2 text-sm outline-none placeholder:text-white/60"
        />
        <button
          type="submit"
          disabled={pending}
          className="tracked bg-[var(--color-accent)] px-4 text-[11px] text-white disabled:opacity-50"
        >
          {pending ? "…" : "Join"}
        </button>
      </div>
      {state.error && <p className="mt-2 text-xs text-red-400">{state.error}</p>}
    </form>
  );
}
