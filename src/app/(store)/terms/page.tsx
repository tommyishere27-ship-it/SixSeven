import PolicyPage from "@/components/policy-page";
import { CURRENCY } from "@/lib/money";

export const metadata = { title: "Terms of Service — SixSeven" };

export default function Terms() {
  return (
    <PolicyPage title="Terms of Service" updated="December 5, 2026">
      <p>
        These terms govern your use of the SixSeven online store and your purchases from us. By
        using the site or placing an order, you agree to them. SixSeven is operated by{" "}
        <strong>[legal entity name]</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;).
      </p>

      <h2>Eligibility</h2>
      <p>You must be able to form a binding contract to place an order. By ordering, you confirm the information you provide is accurate.</p>

      <h2>Products &amp; pricing</h2>
      <ul>
        <li>Prices are shown in <strong>{CURRENCY}</strong> and may change at any time before you order.</li>
        <li>We try to show products and stock accurately, but colours and availability may vary. We may limit quantities or correct errors.</li>
      </ul>

      <h2>Orders</h2>
      <p>Your order is an offer to buy. We may accept or decline it, and may cancel an order (for example if an item is out of stock or a pricing error occurred); if we cancel after payment, we refund you in full.</p>

      <h2>Payment</h2>
      <p>You place your order on this site and send it to us on WhatsApp, where we arrange payment with you. We do not take card details on this site.</p>

      <h2>Shipping, returns &amp; taxes</h2>
      <p>Delivery, returns, refunds, and applicable taxes and duties are described in our <a href="/shipping-returns">Shipping &amp; Returns</a> policy, which forms part of these terms.</p>

      <h2>Intellectual property</h2>
      <p>All content on this site &mdash; names, logos, images, and text &mdash; belongs to SixSeven or its licensors and may not be used without permission.</p>

      <h2>Acceptable use</h2>
      <p>Do not misuse the site, attempt to disrupt it, or use it for unlawful purposes.</p>

      <h2>Limitation of liability</h2>
      <p>To the extent permitted by law, SixSeven is not liable for indirect or consequential losses arising from your use of the site. Nothing here limits liability that cannot be limited by law.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of <strong>[governing jurisdiction]</strong>, and disputes are subject to its courts.</p>

      <h2>Contact</h2>
      <p>Questions? Email <a href="mailto:[support@your-domain]">[support@your-domain]</a>.</p>
    </PolicyPage>
  );
}
