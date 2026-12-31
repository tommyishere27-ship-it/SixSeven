import { Suspense } from "react";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import CartDrawer from "@/components/cart-drawer";
import CookieConsent from "@/components/cookie-consent";
import AnalyticsBeacon from "@/components/analytics-beacon";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16" />}>
        <SiteHeader />
      </Suspense>
      <CartDrawer />
      <main className="min-h-[60vh]">{children}</main>
      <SiteFooter />
      <CookieConsent />
      <AnalyticsBeacon />
    </>
  );
}
