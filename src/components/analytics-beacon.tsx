"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Fires one page-view beacon per navigation (App Router client transitions
// included). De-duped so React strict-mode / re-renders don't double count.
export default function AnalyticsBeacon() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || last.current === pathname) return;
    last.current = pathname;
    fetch("/api/track", {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "view", path: pathname, referrer: document.referrer }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
