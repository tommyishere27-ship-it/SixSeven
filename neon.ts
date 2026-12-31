import { defineConfig } from "@neon/config/v1";

// Neon services this store uses. Run `neon deploy` to provision them and pull
// the generated env vars into .env (see README).
export default defineConfig({
  // Managed Better Auth: customer accounts, sessions, email/password + email OTP.
  auth: true,
  // Object storage for product image uploads (served publicly via the storefront).
  buckets: {
    assets: { access: "public_read" },
  },
  // New non-default branches auto-expire after 7 days (handy for previews).
  branch: (branch) => (branch.isDefault || branch.exists ? {} : { ttl: "7d" }),
});
