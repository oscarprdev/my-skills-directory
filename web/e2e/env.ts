/** Values shared by playwright.config.ts and the tests. */
export const E2E_USER = { id: "user-e2e", email: "e2e@example.com", password: "e2e password 1234" };
export const E2E_AUTH_PORT = 8788;
/** The fake Auth Manager (e2e/fake-auth.ts) the app signs users in against. */
export const E2E_AUTH_URL = `http://127.0.0.1:${E2E_AUTH_PORT}`;
export const E2E_API_PORT = 8789;
/** The fake skills API (e2e/fake-api.ts) the app reads and writes. */
export const E2E_API_URL = `http://127.0.0.1:${E2E_API_PORT}`;
/** What fake-auth.ts signs in with, and what both fakes accept. */
export const E2E_TOKEN = "e2e-session-token";
