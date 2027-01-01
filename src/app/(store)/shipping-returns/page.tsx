import PolicyPage from "@/components/policy-page";
import { CURRENCY } from "@/lib/money";

export const metadata = { title: "Shipping & Returns — SixSeven" };

export default function ShippingReturns() {
  return (
    <PolicyPage title="Shipping & Returns" updated="December 5, 2026">
      <h2>Processing</h2>
      <p>Orders are processed within <strong>[1&ndash;2 business days]</strong>. You&rsquo;ll receive a confirmation once your order ships.</p>

      <h2>Shipping &amp; delivery</h2>
      <ul>
        <li><strong>Where we ship:</strong> [list countries / regions].</li>
        <li><strong>Cost:</strong> [flat rate / free over amount] &mdash; confirmed on WhatsApp before you pay.</li>
        <li><strong>Estimated delivery:</strong> [X&ndash;Y business days] after dispatch. These are estimates, not guarantees.</li>
      </ul>

      <h2>Taxes &amp; duties</h2>
      <p>
        Prices are shown in {CURRENCY}. Any sales tax, VAT, customs duties, or import fees that apply are
        the customer&rsquo;s responsibility and may be collected at checkout or on delivery by the
        courier, depending on your location. Applicable taxes, where charged by us, are calculated
        and confirmed on WhatsApp.
      </p>

      <h2>Returns</h2>
      <p>You may return eligible items within <strong>[14 days]</strong> of delivery. To be accepted, items must be:</p>
      <ul>
        <li>Unworn, unwashed, and in original condition with tags attached.</li>
        <li>In their original packaging.</li>
      </ul>
      <p><strong>Final-sale items, and for hygiene reasons pierced jewellery and intimate items, cannot be returned</strong> unless faulty.</p>

      <h2>How to return</h2>
      <p>Email <a href="mailto:[support@your-domain]">[support@your-domain]</a> with your order number to start a return. Return shipping is <strong>[paid by the customer / prepaid by us]</strong> unless the item is faulty or incorrect.</p>

      <h2>Refunds</h2>
      <p>Once we receive and inspect your return, we&rsquo;ll refund the item price to your original payment method within <strong>[5&ndash;10 business days]</strong>. Original shipping costs are non-refundable unless the return is our error.</p>

      <h2>Exchanges</h2>
      <p>The fastest way to exchange is to return the item for a refund and place a new order for the size or style you want, subject to availability.</p>

      <h2>Faulty or incorrect items</h2>
      <p>If your order arrives damaged or incorrect, email us within <strong>[48 hours]</strong> of delivery with photos and your order number, and we&rsquo;ll make it right.</p>
    </PolicyPage>
  );
}
