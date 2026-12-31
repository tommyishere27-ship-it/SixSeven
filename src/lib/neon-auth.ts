import { createNeonAuth } from "@neon/auth/next/server";

// Managed Neon Auth (Better Auth). Base URL + JWKS come from `neon deploy`;
// the cookie secret is app config (NEON_AUTH_COOKIE_SECRET).
export const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});
