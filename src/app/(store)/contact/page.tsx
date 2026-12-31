import PolicyPage from "@/components/policy-page";

export const metadata = { title: "Contact — SixSeven" };

export default function Contact() {
  return (
    <PolicyPage title="Contact" updated="December 5, 2026">
      <p>We&rsquo;d love to hear from you. For orders, returns, or anything else, reach us at:</p>

      <h2>Email</h2>
      <p><a href="mailto:[support@your-domain]">[support@your-domain]</a> &mdash; we aim to reply within <strong>[1&ndash;2 business days]</strong>.</p>

      <h2>Order help</h2>
      <p>Please include your order number so we can help faster. You can also view your orders and update delivery details from your <a href="/account">account</a>.</p>

      <h2>Returns</h2>
      <p>See our <a href="/shipping-returns">Shipping &amp; Returns</a> policy, then email us to start a return.</p>

      <h2>Where we are</h2>
      <p>[Business name / address], [city, country].</p>
    </PolicyPage>
  );
}
