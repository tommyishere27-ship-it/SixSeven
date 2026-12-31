"use client";

import { useTransition } from "react";
import { deleteProduct } from "@/lib/actions";

export default function DeleteProductButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this product? This cannot be undone.")) {
          start(() => deleteProduct(id));
        }
      }}
      className="text-xs text-[var(--color-muted)] underline hover:text-red-400 disabled:opacity-50"
    >
      {pending ? "…" : "Delete"}
    </button>
  );
}
