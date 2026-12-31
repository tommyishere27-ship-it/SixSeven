"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "cookie_consent_v1";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {}
  }, []);

  function accept() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setShow(false);
  }

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-line)] bg-[var(--color-surface)]">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-[var(--color-muted)]">
          We use essential cookies to keep you signed in and remember your bag, plus first-party
          analytics cookies to understand how the store is used. See our{" "}
          <Link href="/privacy" className="text-[var(--color-paper)] underline">
            Privacy Policy
          </Link>
          .
        </p>
        <button
          onClick={accept}
          className="tracked shrink-0 bg-[var(--color-paper)] px-6 py-2 text-[11px] text-[var(--color-ink)] hover:opacity-90"
        >
          Got It
        </button>
      </div>
    </div>
  );
}
