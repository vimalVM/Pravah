# Pravah Creative Studio Website

Production website for **Pravah Creative Studio**, built with Astro, TypeScript (strict), plain CSS custom properties, GSAP + ScrollTrigger, Three.js (for the approved 3D hero logo), and Cloudflare Workers (`@astrojs/cloudflare`).

All pages are prerendered as static HTML. The only server code is `POST /api/contact` (Zod validation, Cloudflare Turnstile verification, Cloudflare Workers rate limiting configured in `cloudflare.config.ts`, and plain-text email delivery via Resend).

> **Note:** `@astrojs/cloudflare` v15 uses `cloudflare.config.ts` (programmatic Workers config via `@cloudflare/config/public`) instead of `wrangler.jsonc`.

## Local setup

1. Install dependencies:
   ```bash
   npm ci
   ```
   *(On Windows PowerShell if script execution is restricted, use `npm.cmd` and `npx.cmd`.)*
2. Copy `.env.example` to `.env` for local testing and fill in non-secret values (like Cloudflare's test Turnstile site key `1x00000000000000000000AA`).
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. To test the **built** site, CSP `<meta>` tags, and Cloudflare Workers runtime locally:
   ```bash
   npm run build
   npx wrangler dev
   ```
   *(Note: Astro's built-in `security.csp` is inactive during `astro dev` — always verify CSP on `build` + `preview` or `wrangler dev`.)*

## Scripts

- `npm run dev` — local Astro dev server
- `npm run build` — build static pages + Worker bundle
- `npm run preview` — preview built output
- `npm run typecheck` — `astro check && tsc --noEmit`
- `npm run lint` — ESLint (JS, TS, Astro)
- `npm test` — Vitest unit tests
- `npm run test:e2e` — Playwright E2E tests (run `npx playwright install chromium` once first)
- `npm run audit` — fails on high or critical `npm audit` findings

## Environment variables & Cloudflare secrets

Client-safe (prefixed with `PUBLIC_`):
- `PUBLIC_SITE_URL` — canonical production URL (e.g. `https://pravahcreative.com`)
- `PUBLIC_TURNSTILE_SITE_KEY` — Cloudflare Turnstile **site key** (public)

Server-only secrets (set in Cloudflare via `npx wrangler secret put <NAME>`, never commit):
- `RESEND_API_KEY` — Resend API key with sending permission for your verified domain
- `CONTACT_TO_EMAIL` — fixed studio recipient email address
- `CONTACT_FROM_EMAIL` — verified sender address (e.g. `Pravah Website <hello@yourdomain.com>`)
- `TURNSTILE_SECRET_KEY` — Cloudflare Turnstile **secret key**
- `ALLOWED_ORIGINS` — comma-separated origins allowed to `POST /api/contact` (e.g. `https://pravahcreative.com,https://www.pravahcreative.com`)
- `TURNSTILE_HOSTNAMES` — comma-separated hostnames expected in Turnstile verification responses (e.g. `pravahcreative.com,www.pravahcreative.com`)

## Deploying to Cloudflare Workers

1. Update `SITE` values in `src/content/site.ts` and `TEAM` entries in `src/content/team.ts`.
2. Update `Sitemap:` in `public/robots.txt` to match your domain.
3. Log in to Cloudflare with Wrangler:
   ```bash
   npx wrangler login
   ```
4. Set all server-only secrets:
   ```bash
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put CONTACT_TO_EMAIL
   npx wrangler secret put CONTACT_FROM_EMAIL
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put ALLOWED_ORIGINS
   npx wrangler secret put TURNSTILE_HOSTNAMES
   ```
5. Deploy:
   ```bash
   npm run cf:deploy
   ```

## Domain setup

1. Add your custom domain in the Cloudflare dashboard under **Workers & Pages → your worker → Settings → Domains & Routes**.
2. Set `PUBLIC_SITE_URL`, `ALLOWED_ORIGINS`, and `TURNSTILE_HOSTNAMES` to your custom domain.
3. Create a Turnstile widget in Cloudflare restricted to your production hostname(s).
4. Enable **Always Use HTTPS** and TLS 1.2+ in Cloudflare SSL/TLS settings.

## Email domain verification (SPF, DKIM, DMARC)

In **Resend → Domains**, add your domain and copy the generated DNS records into Cloudflare DNS (set **Proxy status** to **DNS only**):

1. **SPF** (`TXT` on `@` or the subdomain Resend specifies, e.g. `send`): authorizes Resend to send mail on your domain's behalf.
2. **DKIM** (`TXT` record(s) like `resend._domainkey`): cryptographically signs outgoing messages.
3. **DMARC** (`TXT` on `_dmarc`): start with monitoring and tighten once verified:
   ```text
   v=DMARC1; p=quarantine; rua=mailto:dmarc@yourdomain.com
   ```
   Move to `p=reject` after confirming legitimate mail passes SPF and DKIM.

## Updating content & adding a client

All editable copy lives under `src/content/`:
- `src/content/site.ts` — studio copy, tagline, contact details, site URL
- `src/content/team.ts` — team of three (names, roles, bios, optional photos)
- `src/content/services.ts` — services, problem list, differentiators, 6-step process
- `src/content/clients.ts` — client portfolio (starts empty)

While `CLIENTS` in `src/content/clients.ts` is empty, the **Work** nav link and the **Selected clients** section on Home stay hidden. To add a real client (with their permission):

1. Add an optimised WebP or AVIF reel/image thumbnail (and optional logo) under `public/images/clients/`.
2. Add an entry to `CLIENTS` in `src/content/clients.ts` matching `ClientItem`:
   ```ts
   {
     slug: 'client-slug',
     name: 'Client Name',
     description: 'Short description of the work.',
     services: ['content-creation', 'brand-styling'],
     thumbnailSrc: '/images/clients/client-reel.webp',
     thumbnailAlt: 'Descriptive alt text',
     thumbnailWidth: 720,
     thumbnailHeight: 900,
     externalUrl: 'https://www.instagram.com/reel/...',
     externalLabel: 'Watch reel on Instagram →',
   }
   ```
3. Do not embed Instagram iframes or third-party scripts — link thumbnails externally with `rel="noopener noreferrer"` (handled automatically by `ClientCard.astro`).

## Fonts

The site self-hosts free OFL fallbacks via `@fontsource/*` (`Yeseva One`, `Cooper Hewitt`, `Sacramento`, `Montserrat Light`). If you purchase licensed WOFF2 files for `TAN Headline`, `Vintage Goods`, or `Sackers Gothic Light`, place them in `public/fonts/`, add `@font-face` declarations with `font-display: swap`, and update the corresponding token in `src/styles/tokens.css`.
