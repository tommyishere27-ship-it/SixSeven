"use client";

import { useEffect } from "react";

// Opens WhatsApp as soon as an order is placed (?open=1). The flag is dropped
// first so coming back or refreshing doesn't open it again; the link stays as
// a fallback.
export default function OpenWhatsApp({ url }: { url: string }) {
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("open")) return;
    window.history.replaceState(null, "", window.location.pathname);
    window.location.href = url;
  }, [url]);

  return (
    <a
      href={url}
      className="tracked mt-8 block w-full bg-[var(--color-accent)] py-4 text-center text-xs text-white hover:opacity-90"
    >
      Open WhatsApp Again
    </a>
  );
}
