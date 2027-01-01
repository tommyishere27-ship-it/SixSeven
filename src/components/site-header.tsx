"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./cart";

const links = [
  { href: "/shop", label: "Shop All" },
  { href: "/shop?category=tees", label: "Tees" },
  { href: "/shop?category=hoodies", label: "Hoodies" },
  { href: "/shop?category=bottoms", label: "Bottoms" },
  { href: "/shop?category=accessories", label: "Accessories" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function SiteHeader() {
  const cart = useCart();
  // The bag lives in the browser; match the server's HTML until mounted.
  const [mounted, setMounted] = useState(false);
  const count = mounted ? cart.count : 0;
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const category = useSearchParams().get("category");
  const current = category ? `/shop?category=${category}` : pathname;

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // See-through over the homepage hero, solid everywhere else.
  const overHero = pathname === "/" && !scrolled && !menu;

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-colors duration-300 ${
        overHero
          ? "border-transparent text-white"
          : "border-[var(--color-line)] bg-[var(--color-ink)] text-[var(--color-paper)]"
      }`}
    >
      <div className="flex h-16 items-center gap-10 px-4 sm:px-8">
        <button
          className="-m-2 p-2 lg:hidden"
          onClick={() => setMenu((v) => !v)}
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
        >
          <Icon d={menu ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"} />
        </button>
        <Link href="/" className="wordmark text-2xl max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2">
          SIXSEVEN
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              aria-current={current === l.href ? "page" : undefined}
              className="tracked text-[11px] underline-offset-8 hover:underline aria-[current=page]:underline"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <button onClick={() => cart.setOpen(true)} className="relative -mr-2 p-2" aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}>
            <Icon d="M4 8h16l-1 13H5L4 8zM8 8V7a4 4 0 018 0v1" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[10px] leading-none text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {menu && (
        <nav aria-label="Main" className="flex flex-col border-t border-[var(--color-line)] lg:hidden">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setMenu(false)}
              className="tracked border-b border-[var(--color-line)] px-6 py-5 text-xs last:border-b-0"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
