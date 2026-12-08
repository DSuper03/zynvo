# Cloudflare Workers migration

## Build, preview, deploy

Set BACKEND_BASE_URL to the real backend for builds; pages such as /events fetch backend data during static generation. Set all NEXT_PUBLIC_* values in the build environment because Next.js embeds them at build time.

- npm run cf:build
- npm run cf:preview
- npm run cf:deploy

Use npm install --legacy-peer-deps if npm reports peer dependency conflicts. Copy .dev.vars.example to .dev.vars for local Worker secrets. For deployment, set secrets with npx wrangler secret put CLERK_SECRET_KEY and repeat for each secret key. Configure non-secret values in wrangler.jsonc or the Cloudflare dashboard.

Create the SEO KV namespace with npx wrangler kv namespace create SEO_KV, then replace the placeholder namespace ID in wrangler.jsonc.

## DNS cutover checklist

1. Export or record all current DNS records before changing anything.
2. Copy every record to Cloudflare, including all clerk.zynvosocial.com CNAME records. Keep Clerk CNAMEs DNS-only (not proxied).
3. Copy all MX records and related email records (SPF, DKIM, DMARC, verification TXT records) unchanged.
4. Confirm the copied records resolve correctly, then change nameservers only when ready for cutover.
5. Verify Clerk authentication, email delivery, and the site after propagation.

Do not remove the Vercel project or its configuration as part of this migration.
