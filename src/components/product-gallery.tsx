"use client";

import { useState } from "react";

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const pics = images.length ? images : [""];
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {pics.length > 1 && (
        <div className="flex gap-3 md:flex-col">
          {pics.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`h-20 w-16 shrink-0 overflow-hidden border hover-fade ${
                active === i ? "border-[var(--color-paper)]" : "border-[var(--color-line)]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="aspect-[3/4] flex-1 overflow-hidden bg-[var(--color-surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pics[active]} alt={name} className="h-full w-full object-cover" />
      </div>
    </div>
  );
}
