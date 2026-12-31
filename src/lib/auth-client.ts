"use client";

import { createAuthClient } from "@neon/auth/next";

// Talks to the same-origin /api/auth proxy. Takes no arguments.
export const authClient = createAuthClient();
