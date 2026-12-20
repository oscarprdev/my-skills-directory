/** Values shared by playwright.config.ts and the tests. */
export const E2E_USER = { email: "e2e@example.com", password: "e2e password 1234" };
export const E2E_AUTH_PORT = 8788;
/** The fake Auth Manager (e2e/fake-auth.ts) the app signs users in against. */
export const E2E_AUTH_URL = `http://127.0.0.1:${E2E_AUTH_PORT}`;
