"use client";

// Fire-and-forget client event beacon (add_to_cart, checkout_start, ...).
// Page views are handled separately by AnalyticsBeacon.
export function trackEvent(name: string, meta?: Record<string, unknown>) {
  try {
    fetch("/api/track", {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "event", name, path: location.pathname, meta }),
    }).catch(() => {});
  } catch {
    // ignore
  }
}
