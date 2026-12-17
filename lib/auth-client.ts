"use client";

import { createAuthClient } from "better-auth/react";

// Same-origin by default — works on any deployed domain without rebuilding env vars.
export const authClient = createAuthClient();
