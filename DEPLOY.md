# Deployment Guide

The UI deploys to Vercel. The API deploys separately from the [my-skills-directory-backend](https://github.com/oscarprdev/my-skills-directory-backend) repo (Railway).

## Vercel

1. Create a project from this repo
2. Set **Root Directory** to `web/`
3. Set env `NEXT_PUBLIC_API_URL` to the API domain, e.g. `https://my-skills-directory-production.up.railway.app`
4. Deploy

Then add the Vercel domain (e.g. `https://my-skills-directory.vercel.app`) to `ALLOWED_ORIGIN` on the API, or writes from the browser (category changes, imports) fail with "Cannot reach the API".

## Updating

Push to `main` → Vercel auto-redeploys. `NEXT_PUBLIC_*` variables are baked in at build time, so changing one needs a redeploy.

## Troubleshooting

- **"Backend not running" on every page:** `NEXT_PUBLIC_API_URL` is missing or wrong in Vercel, or the API is down. Open `<api>/api/skills` in the browser to tell them apart.
- **Pages load but imports or category changes fail:** CORS. The API's `ALLOWED_ORIGIN` must match this deployment's origin exactly (scheme, host, no trailing slash).
