# Deployment Guide

The UI runs at https://my-skills-directory.vercel.app, deployed from `main` by Vercel. The API deploys separately from the [my-skills-directory-backend](https://github.com/oscarprdev/my-skills-directory-backend) repo (Railway), and accounts live in [Auth Manager](https://tiny-auth-manager.vercel.app).

## Vercel

1. Create a project from this repo
2. Set **Root Directory** to `web/`
3. Set env `NEXT_PUBLIC_API_URL` to the API domain, e.g. `https://my-skills-directory-production.up.railway.app`. `AUTH_URL` and `AUTH_APP_ID` default to the deployed Auth Manager and `my-skills-directory`, and `APP_URL` is taken from Vercel's production URL, so they only need setting for a different Auth Manager or a custom domain.
4. Deploy

Then:

- Add the Vercel domain (e.g. `https://my-skills-directory.vercel.app`) to `ALLOWED_ORIGIN` on the API, or writes from the browser (category changes, imports) fail with "Cannot reach the API".
- Make sure the same origin is registered for the `my-skills-directory` app in Auth Manager (**Apps** in its dashboard, or `pnpm db:seed` there), or sign-in and verification links are refused.

## Updating

Push to `main` → Vercel auto-redeploys. `NEXT_PUBLIC_*` variables are baked in at build time, so changing one needs a redeploy.

## Troubleshooting

- **"Backend not running" on every page:** `NEXT_PUBLIC_API_URL` is missing or wrong in Vercel, or the API is down. Open `<api>/api/skills` in the browser to tell them apart.
- **Pages load but imports or category changes fail:** CORS. The API's `ALLOWED_ORIGIN` must match this deployment's origin exactly (scheme, host, no trailing slash).
- **"Sign-in isn't available right now":** Auth Manager can't be reached from the server, or this origin isn't registered for the app there. Check `AUTH_URL` and the app's origins in Auth Manager.
