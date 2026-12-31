import Link from "next/link";
import NewsletterForm from "./newsletter-form";

export default function SiteFooter() {
  return (
    <footer className="bg-[var(--color-paper)] text-[var(--color-ink)]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-16 sm:px-6 md:grid-cols-4">
        <div>
          <h3 className="wordmark text-3xl">SIXSEVEN</h3>
          <p className="mt-4 max-w-xs text-sm text-white/60">
            Streetwear for people who don&rsquo;t whisper.
          </p>
        </div>
        <div>
          <h4 className="tracked mb-4 text-[11px] text-white/60">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-white/60">All Products</Link></li>
            <li><Link href="/shop?category=tees" className="hover:text-white/60">Tees</Link></li>
            <li><Link href="/shop?category=hoodies" className="hover:text-white/60">Hoodies</Link></li>
            <li><Link href="/shop?category=bottoms" className="hover:text-white/60">Bottoms</Link></li>
            <li><Link href="/shop?category=accessories" className="hover:text-white/60">Accessories</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="tracked mb-4 text-[11px] text-white/60">Info</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link href="/shipping-returns" className="hover:text-white">Shipping &amp; Returns</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="tracked mb-4 text-[11px] text-white/60">Newsletter</h4>
          <p className="mb-4 text-sm text-white/60">Early access to new drops.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-white/15 px-6 py-6 text-center text-[11px] text-white/60">
        © {new Date().getFullYear()} SixSeven. All rights reserved.
      </div>
    </footer>
  );
}
