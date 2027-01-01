import CheckoutSummary from "@/components/checkout-summary";
import TrackEvent from "@/components/track-event";
import { AUTO_SEND } from "@/lib/whatsapp";

export const metadata = { title: "Checkout — SixSeven" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-14 sm:px-6">
      <TrackEvent name="checkout_start" />
      <h1 className="display mb-10 text-4xl">Checkout</h1>
      <CheckoutSummary autoSend={AUTO_SEND} />
    </div>
  );
}
