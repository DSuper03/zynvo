# Cloudflare Workers migration

## Build, preview, deploy

Set BACKEND*BASE_URL to the real backend for builds; pages such as /events fetch backend data during static generation. Set all NEXT_PUBLIC*\* values in the build environment because Next.js embeds them at build time.

- npm run cf:build
- npm run cf:preview
- npm run cf:deploy

## Automatic production deploys

The GitHub Actions workflow deploys the Worker after each push to `main`. Before enabling it, add these repository secrets under **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN` with permission to deploy Workers for this account.
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` for the production Clerk instance; it is embedded in the build.
- `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` (the `phc_…` project token). Without it the build silently ships with PostHog disabled, because `NEXT_PUBLIC_*` values are embedded at build time. `NEXT_PUBLIC_POSTHOG_HOST` is optional.

The workflow runs the TypeScript check, builds the Worker, deploys using `wrangler.toml`, then checks `/`, `/events`, and `/api/health`. A failed upload leaves the current deployment serving traffic. If a successful upload fails its health checks, the workflow rolls back to the preceding Worker version. Cloudflare retains recent versions for rollback; keep the Worker bindings and namespaces used by those versions in place.

You can also roll back manually from **Cloudflare Dashboard → Workers & Pages → zynvo-web → Deployments**, or with `npx wrangler rollback` from this repo.

Use npm install --legacy-peer-deps if npm reports peer dependency conflicts. Copy .dev.vars.example to .dev.vars for local Worker secrets. For deployment, set secrets with npx wrangler secret put CLERK_SECRET_KEY and repeat for each secret key. Configure non-secret values in wrangler.jsonc or the Cloudflare dashboard.

Create the SEO KV namespace with npx wrangler kv namespace create SEO_KV, then replace the placeholder namespace ID in wrangler.jsonc.

## DNS cutover checklist

1. Export or record all current DNS records before changing anything.
2. Copy every record to Cloudflare, including all clerk.zynvosocial.com CNAME records. Keep Clerk CNAMEs DNS-only (not proxied).
3. Copy all MX records and related email records (SPF, DKIM, DMARC, verification TXT records) unchanged.
4. Confirm the copied records resolve correctly, then change nameservers only when ready for cutover.
5. Verify Clerk authentication, email delivery, and the site after propagation.

Do not remove the Vercel project or its configuration as part of this migration.
