"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/track";

// Drop-in that fires a single event when the page it sits on mounts.
// Used for checkout_start.
export default function TrackEvent({ name }: { name: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    trackEvent(name);
  }, [name]);
  return null;
}
