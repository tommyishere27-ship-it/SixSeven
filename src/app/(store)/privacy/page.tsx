import PolicyPage from "@/components/policy-page";

export const metadata = { title: "Privacy Policy — SixSeven" };

export default function Privacy() {
  return (
    <PolicyPage title="Privacy Policy" updated="December 18, 2026">
      <p>
        This policy explains how SixSeven (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, and
        protects your personal information when you shop with us at this store. By using the site
        you agree to this policy. SixSeven is operated by{" "}
        <strong>[legal entity name]</strong>, <strong>[registered address]</strong>.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li><strong>Account &amp; contact:</strong> your email address and mobile number, used to create your account and verify your email.</li>
        <li><strong>Order &amp; delivery:</strong> your name, delivery address, and order contents.</li>
        <li><strong>Technical:</strong> essential cookies that keep you signed in and remember your shopping bag (see Cookies below).</li>
        <li><strong>Usage &amp; analytics:</strong> when you visit the site we record the pages you view, the site you arrived from (referrer), your approximate location (country/city), your device, browser and operating system, your IP address, and a first-party visitor and session identifier. We use this first-party analytics to understand traffic, measure how the store performs, and improve it. We do not use third-party advertising trackers.</li>
      </ul>
      <p>We do not currently collect payment card details on this site &mdash; payments are handled by our payment provider.</p>

      <h2>How we use your information</h2>
      <ul>
        <li>To create and secure your account and verify your email address.</li>
        <li>To process, fulfil, and deliver your orders and contact you about them.</li>
        <li>To respond to your enquiries and provide customer support.</li>
        <li>To measure site traffic and performance, maintain security and activity logs, and improve the store (first-party analytics).</li>
        <li>To meet our legal, tax, and accounting obligations.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>We share the minimum necessary with service providers who help us run the store:</p>
      <ul>
        <li><strong>Payment provider</strong> &mdash; to take payment securely.</li>
        <li><strong>Delivery / courier partners</strong> &mdash; to ship your order.</li>
        <li><strong>Hosting &amp; database (Neon) and email delivery</strong> &mdash; to run the site and send verification messages.</li>
      </ul>
      <p>We never sell your personal information.</p>

      <h2>Cookies</h2>
      <p>
        We use essential cookies and local storage: a secure session cookie to keep you signed in,
        and your shopping bag stored in your browser. We also set two first-party analytics cookies
        &mdash; a long-lived visitor id and a short-lived session id &mdash; so we can count visits
        and measure how the store is used. These are our own cookies; we do not use advertising or
        third-party tracking cookies, and we do not share this data with advertisers.
      </p>

      <h2>Data retention</h2>
      <p>We keep your account and order information for as long as your account is active or as needed to provide the service and meet legal obligations, then delete or anonymise it. Analytics and activity logs (including IP addresses) are retained to run and secure the store and may be periodically aggregated or deleted.</p>

      <h2>Your rights</h2>
      <p>You may request access to, correction of, or deletion of your personal data, and you can update your delivery details anytime from your account. To make a request, contact us at <a href="mailto:[support@your-domain]">[support@your-domain]</a>.</p>

      <h2>Security</h2>
      <p>We use industry-standard measures to protect your data, including encrypted connections and a managed database. No method of transmission is completely secure, so we cannot guarantee absolute security.</p>

      <h2>Changes</h2>
      <p>We may update this policy from time to time. Material changes will be posted on this page with a new &ldquo;last updated&rdquo; date.</p>

      <h2>Contact</h2>
      <p>Questions about this policy? Email <a href="mailto:[support@your-domain]">[support@your-domain]</a>.</p>
    </PolicyPage>
  );
}
