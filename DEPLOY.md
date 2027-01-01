# Deployment Guide

The UI runs at https://my-skills-directory.vercel.app, deployed from `main` by Vercel. The API deploys separately from the [my-skills-directory-backend](https://github.com/oscarprdev/my-skills-directory-backend) repo (Railway), and accounts live in [Auth Manager](https://tiny-auth-manager.vercel.app).

## Vercel

Deploy the API first: this app calls its publishing endpoints, and expects the signed install links it hands out. On the API, mount a volume for `DATA_DIR` and set `PUBLIC_URL` and `LINK_SECRET` (see its DEPLOY.md). Install commands copied before that deploy stop working, and private ones now expire after 1 hour.

1. Create a project from this repo
2. Set **Root Directory** to `web/`
3. Set env `API_URL` to the API domain (server only, no `NEXT_PUBLIC_` prefix), e.g. `https://my-skills-directory-production.up.railway.app`. `AUTH_URL` and `AUTH_APP_ID` default to the deployed Auth Manager and `my-skills-directory`, and `APP_URL` is taken from Vercel's production URL, so they only need setting for a different Auth Manager or a custom domain.
4. Deploy

Then:

- On the API (Railway) set `AUTH_URL=https://tiny-auth-manager.vercel.app` and `OWNER_EMAIL` to your own email, so the API tells users apart. Without `AUTH_URL` it runs open and everyone sees the same skills.
- The browser only talks to this app, which forwards its calls to `API_URL`, so `ALLOWED_ORIGIN` on the API isn't needed for it.
- Make sure the same origin is registered for the `my-skills-directory` app in Auth Manager (**Apps** in its dashboard, or `pnpm db:seed` there), or sign-in and verification links are refused.

## Updating

Push to `main` → Vercel auto-redeploys. `NEXT_PUBLIC_*` variables are baked in at build time, so changing one needs a redeploy.

## Troubleshooting

- **"Can't load the skills from other users" or from your account:** `API_URL` is missing or wrong in Vercel, or the API is down. Open `<api>/api/health` in the browser to tell them apart.
- **Every user sees the same skills:** the API runs open. Set `AUTH_URL` on the API (Railway) so it checks the session token, and `OWNER_EMAIL` to the one account that works in the committed `skills/`. Every other account gets its own empty skills.
- **You see no skills after setting `AUTH_URL`:** `OWNER_EMAIL` is empty or isn't the email you sign in with.
- **"Sign-in isn't available right now":** Auth Manager can't be reached from the server, or this origin isn't registered for the app there. Check `AUTH_URL` and the app's origins in Auth Manager.
