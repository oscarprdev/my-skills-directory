/*
 * How long a server call may take before we give up. Imports and uploads have no
 * limit: they can legitimately run for a long time.
 */
export const AUTH_TIMEOUT_MS = 8_000;
export const API_TIMEOUT_MS = 15_000;
