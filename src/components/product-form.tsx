"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { CURRENCY } from "@/lib/money";

export type ProductFormValues = {
  name: string;
  description: string;
  priceLKR: string;
  category: string;
  sizes: string;
  colors: string;
  images: string[];
  featured: boolean;
  active: boolean;
  sizeStock: Record<string, number>;
  stock: string;
};

function parseCsv(s: string): string[] {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

const CATEGORIES = ["tees", "hoodies", "bottoms", "accessories"];

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="tracked bg-[var(--color-paper)] px-8 py-3 text-xs text-[var(--color-ink)] hover:opacity-90 disabled:opacity-50"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

export default function ProductForm({
  action,
  initial,
  submitLabel = "Save Product",
}: {
  action: (fd: FormData) => void | Promise<void>;
  initial?: Partial<ProductFormValues>;
  submitLabel?: string;
}) {
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sizes, setSizes] = useState(initial?.sizes ?? "");
  const [sizeStock, setSizeStock] = useState<Record<string, number>>(initial?.sizeStock ?? {});
  const sizeList = parseCsv(sizes);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Upload failed");
        setImages((cur) => [...cur, json.url]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function addUrl() {
    const u = urlInput.trim();
    if (u) {
      setImages((cur) => [...cur, u]);
      setUrlInput("");
    }
  }

  const label = "tracked mb-2 block text-[11px] text-[var(--color-muted)]";
  const input =
    "w-full border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-paper)]";

  return (
    <form action={action} className="max-w-2xl space-y-7">
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      <div>
        <label className={label}>Product Name *</label>
        <input name="name" required defaultValue={initial?.name} className={input} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className={label}>Price ({CURRENCY}) *</label>
          <input
            name="price"
            type="number"
            step="1"
            min="0"
            required
            defaultValue={initial?.priceLKR}
            className={input}
          />
        </div>
        <div>
          <label className={label}>Category</label>
          <select name="category" defaultValue={initial?.category ?? "tees"} className={input}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[var(--color-surface)] capitalize">
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={label}>Sizes (comma separated)</label>
        <input
          name="sizes"
          placeholder="S, M, L, XL"
          value={sizes}
          onChange={(e) => setSizes(e.target.value)}
          className={input}
        />
      </div>

      <div>
        <label className={label}>Colours (comma separated)</label>
        <input
          name="colors"
          placeholder="Black, Cream, Rose"
          defaultValue={initial?.colors}
          className={input}
        />
      </div>

      {/* Stock: per size when sizes are set, otherwise a single quantity. */}
      <input type="hidden" name="sizeStock" value={JSON.stringify(sizeStock)} />
      {sizeList.length > 0 ? (
        <div>
          <label className={label}>Stock per size *</label>
          <div className="flex flex-wrap gap-3">
            {sizeList.map((s) => (
              <div key={s} className="flex items-center gap-2">
                <span className="w-24 text-sm text-[var(--color-muted)]">{s}</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={sizeStock[s] ?? 0}
                  onChange={(e) =>
                    setSizeStock((cur) => ({ ...cur, [s]: Math.max(0, parseInt(e.target.value, 10) || 0) }))
                  }
                  className="w-24 border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--color-paper)]"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <label className={label}>Stock Qty *</label>
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            required
            defaultValue={initial?.stock ?? "0"}
            className={`${input} max-w-40`}
          />
        </div>
      )}

      <div>
        <label className={label}>Description</label>
        <textarea
          name="description"
          rows={5}
          defaultValue={initial?.description}
          className={input}
        />
      </div>

      {/* Images */}
      <div>
        <label className={label}>Images</label>
        {images.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-3">
            {images.map((src, i) => (
              <div key={i} className="relative h-24 w-20 overflow-hidden border border-[var(--color-line)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((cur) => cur.filter((_, j) => j !== i))}
                  className="absolute right-0 top-0 bg-black/70 px-1.5 text-xs"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label className="tracked cursor-pointer border border-[var(--color-line)] px-4 py-2 text-[11px] hover:border-[var(--color-paper)]">
            {uploading ? "Uploading…" : "Upload Files"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>
          <span className="text-xs text-[var(--color-muted)]">or paste URL</span>
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://…"
            className="flex-1 min-w-48 border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-sm outline-none"
          />
          <button
            type="button"
            onClick={addUrl}
            className="tracked border border-[var(--color-line)] px-4 py-2 text-[11px] hover:border-[var(--color-paper)]"
          >
            Add
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      </div>

      <div className="flex gap-8">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={initial?.featured} />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="active"
            defaultChecked={initial?.active ?? true}
          />
          Active (visible in shop)
        </label>
      </div>

      <div className="pt-2">
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
