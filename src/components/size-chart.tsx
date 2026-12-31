"use client";

import { useState } from "react";

// shortcut: one generic unisex chart for the whole store. Swap in your
// supplier's numbers, and go per-product if garments differ enough to matter.
const ROWS = [
  { size: "S", chest: "34–36", waist: "28–30" },
  { size: "M", chest: "38–40", waist: "32–34" },
  { size: "L", chest: "42–44", waist: "36–38" },
  { size: "XL", chest: "46–48", waist: "40–42" },
  { size: "2XL", chest: "50–52", waist: "44–46" },
];

export default function SizeChart() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="tracked text-[11px] text-[var(--color-muted)] underline hover:text-[var(--color-paper)] hover-fade"
      >
        Size Chart
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Size chart"
        >
          <div
            className="w-full max-w-lg border border-[var(--color-line)] bg-[var(--color-ink)] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="display text-2xl">Size Chart</h2>
              <button
                onClick={() => setOpen(false)}
                className="tracked text-xs text-[var(--color-muted)] hover:text-[var(--color-paper)]"
                aria-label="Close"
              >
                Close
              </button>
            </div>
            <p className="mb-5 text-xs text-[var(--color-muted)]">
              Body measurements in inches. If you&rsquo;re between sizes, we recommend sizing up.
            </p>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="tracked border-b border-[var(--color-line)] text-left text-[10px] text-[var(--color-muted)]">
                  <th className="py-2 pr-2 font-normal">Size</th>
                  <th className="py-2 pr-2 font-normal">Chest</th>
                  <th className="py-2 pr-2 font-normal">Waist</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.size} className="border-b border-[var(--color-line)]/60">
                    <td className="py-2.5 pr-2">{r.size}</td>
                    <td className="py-2.5 pr-2 text-[var(--color-muted)]">{r.chest}</td>
                    <td className="py-2.5 pr-2 text-[var(--color-muted)]">{r.waist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
