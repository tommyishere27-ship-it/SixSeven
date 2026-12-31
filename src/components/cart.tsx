"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  price: number; // cents
  image: string;
  size: string;
  color: string;
  qty: number;
};

type CartContext = {
  items: CartItem[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (productId: number, size: string, color: string, qty: number) => void;
  remove: (productId: number, size: string, color: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartContext | null>(null);
const KEY = "cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  const api: CartContext = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);
    return {
      items,
      count,
      subtotal,
      open,
      setOpen,
      add: (item, qty = 1) =>
        setItems((cur) => {
          const idx = cur.findIndex(
            (i) => i.productId === item.productId && i.size === item.size && i.color === item.color,
          );
          if (idx >= 0) {
            const copy = [...cur];
            copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
            return copy;
          }
          return [...cur, { ...item, qty }];
        }),
      setQty: (productId, size, color, qty) =>
        setItems((cur) =>
          cur
            .map((i) =>
              i.productId === productId && i.size === size && i.color === color ? { ...i, qty } : i,
            )
            .filter((i) => i.qty > 0),
        ),
      remove: (productId, size, color) =>
        setItems((cur) =>
          cur.filter((i) => !(i.productId === productId && i.size === size && i.color === color)),
        ),
      clear: () => setItems([]),
    };
  }, [items, open]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}
