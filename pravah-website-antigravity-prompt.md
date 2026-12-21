# Build prompt: Pravah Creative Studio website

## Your role and how to work

You are a senior full-stack developer and web designer. Build a production website for Pravah Creative Studio, a three-person creative studio that helps brands with content, design and social media. The studio has no website yet. The goal of this one is to show what they do, show their clients' work and get enquiries.

1. Write an implementation plan (file tree, components, animation plan, security plan) and wait for my approval before coding.
2. Build in phases: setup and design tokens, pages, animation, contact form, security, testing. Show me each phase running in the browser.
3. Never invent clients, testimonials, numbers, awards, team names or contact details. If something is missing, ask me or leave a clearly marked entry in the content files.
4. If a requirement here conflicts with the current docs of a library, follow the docs and tell me.

## Tech stack

- Astro (latest stable) with TypeScript in strict mode
- Plain CSS with custom properties, or Tailwind CSS mapped to the tokens below
- GSAP with ScrollTrigger for animation
- Cloudflare Workers hosting through the official Astro Cloudflare adapter
- All pages prerendered as static HTML. The only server code is `POST /api/contact`
- Resend for enquiry emails, Cloudflare Turnstile for spam protection, Zod for validation
- No database, login, admin panel or CMS

Content lives in typed files under `src/content/` (services, clients, team, site settings) so it can be updated without touching components.

## Design system

The look comes from the studio's own marketing deck: deep red full-bleed backgrounds, soft pink and white type, and huge headline words cropped by the bottom edge of each section.

### Colors (use these, add no other hues)

| Token | Hex | Use |
|---|---|---|
| `--red` | `#860004` | Main background |
| `--pink` | `#FDA1AF` | Giant headlines, lists, accents, buttons |
| `--white` | `#FFFFFF` | Body text and headings |
| `--ink` | `#1F1F1F` | Offset shadow behind the logo, text on pink |

Never put black or ink text on the red background. It is too hard to read.

### Fonts

| Role | Font in the deck | Free fallback |
|---|---|---|
| Headlines | TAN Headline | Yeseva One |
| Body and UI | Cooper Hewitt (Book, Bold) | Cooper Hewitt is free (OFL), so self-host it |
| Script accent ("Thank you") | Vintage Goods | Sacramento |
| Wide light capitals (closing line) | Sackers Gothic Light | Montserrat Light |

TAN Headline, Vintage Goods and Sackers Gothic are commercial fonts. Use them only if I put licensed web font files in `public/fonts/`. Otherwise use the fallbacks. Do not extract fonts from the PDF or download them from free font sites. Self-host every font as WOFF2 with `font-display: swap`. Define font families as tokens so swapping them is a one-line change.

Use the headline font only for large text. Paragraphs and form fields use Cooper Hewitt in sentence case, with lines under 75 characters.

### Logo (3D, already built)

I have added `reference/pravah-logo-3d.html` to the project. It is the working, approved 3D animation of the studio's logo, traced from the original artwork. Use it as the hero of the Home page.

- Turn it into an Astro component. Keep its shape data, thin depth, shadow offset, colors, intro animation, pointer tilt and tap to replay. Do not redraw the logo, thicken it or replace it with a font.
- Install three.js from npm instead of the CDN script. Keep version 0.128, or update the code carefully to the current version and check it looks the same.
- Make the canvas background transparent over the hero's red.
- Load it lazily with a static image of the logo shown first, so it does not slow the page. Pause rendering when it is off screen or the tab is hidden.
- Keep the fallback for devices without WebGL.
- In the header and footer, use a small flat SVG made from the same shape data.

### Motion (this must feel like a moving, animated website)

"Flow" (the meaning of pravah) is the idea that ties it together. Things should move like liquid: smooth, continuous, left to right.

- Hero: the 3D logo intro, then the headline and button rise in. A soft pink wave moves slowly along the bottom edge.
- A moving ribbon of service names between the hero and the next section.
- Giant pink section words slide sideways as the visitor scrolls.
- Section text reveals line by line, with a different move for each kind of content: the problem list slides in one item at a time, service cards flip or lift in, team members unmask.
- A thin pink line draws itself through the "How we work" steps, lighting up each step as it arrives.
- Client thumbnails zoom gently and show details on hover, tap or focus.
- Buttons react to the pointer, the mobile menu opens with a wave wipe, and pages cross-fade using CSS view transitions.

Keep it at 60 fps on a mid-range phone. Animate only `transform`, `opacity`, `clip-path` and SVG stroke, apart from the WebGL logo. No scroll hijacking and no loading screen. Provide a visible "Pause animations" button that stops all looping motion. With `prefers-reduced-motion`, show everything in its final state. All content must stay visible if JavaScript fails.

## Pages

1. Home: hero, short introduction, the problem, services preview, what makes the studio different, selected clients, call to action.
2. About: who we are, mission, the team of three.
3. Services: full list and the six-step process.
4. Work: client grid. Each client has a name, logo, image or reel thumbnail, services provided, a short description and an external link.
5. Contact: form plus direct email, phone, WhatsApp and Instagram links.
6. Privacy notice and a custom 404 page.

Header with clear navigation and an accessible mobile menu. Footer with contact links.

## Content

Use this copy. It has been cleaned up from the deck.

Hero: "Social media that looks like your brand." Supporting line: "Pravah is a creative studio for reels, photos, design and account management." Button: "Start a project".

Who we are: "We're a creative studio that helps brands grow with storytelling, visuals and strategy. Pravah means flow, and we want your ideas, content and growth to move that way. There are three of us, and we work together to keep your online presence clear and consistent."

Mission: "To lift brands through strong content, clean design and a digital presence that means something. We want your brand to look professional, trustworthy and current, so people connect with it quickly."

The problem (heading "Where most brands get stuck"): low reach, irregular posting, no clear visual identity, weak content, no strategy, little engagement.

Services:
- Content creation: reels, cinematic shots, professional photos and editing
- Social media management: posting, captions, hashtags and story planning
- Brand styling: consistent colors, fonts and layouts
- Post design
- Engagement strategy
- Website support: basic setup

What makes us different: quality over quantity, cinematic content, a young and energetic team, consistency backed by strategy, affordable starter pricing, an approach shaped around each brand.

How we work: understand the brand, plan concepts, shoot reels and photos, edit and design, post and optimise, send a weekly insights report.

Why it matters: "Your social media is often the first thing people see. Good visuals help them trust you, and posting regularly keeps them coming back."

Closing: "Thank you. Let's create something unforgettable."

## Clients

Create `src/content/clients.ts` with a typed schema and an empty list. While it is empty, hide the client section on Home and the Work link in navigation. I will add real clients, with their permission, later. Show reels as optimised thumbnails that link to Instagram. Do not embed third-party scripts.

## Contact form

Fields: name, email, phone (optional), business name (optional), service of interest, message, and a consent checkbox linking to the privacy notice.

- Validate in the browser for convenience and again on the server with the same Zod schema.
- Show clear inline errors, a sending state, a success message and a failure message that offers the direct email link.
- The recipient address is fixed on the server. The visitor's email goes only in `Reply-To`.
- Send plain-text email, so submitted content is never rendered as HTML.
- Do not log message contents or personal details.

## Security requirements

Follow the OWASP Top 10 and treat every input as hostile.

- Verify the Turnstile token on the server for every submission and check the expected hostname.
- Rate limit the contact endpoint by IP using Cloudflare's rate limiting. Add a honeypot field.
- Accept only `POST` with the expected content type. Check the `Origin` header. Reject bodies over 10 KB and unknown fields.
- Strip line breaks from anything used in email headers and set maximum lengths on all fields.
- Return generic errors. No stack traces or internal details.
- Set a strict Content Security Policy using Astro's built-in CSP support. No `unsafe-eval` and no `unsafe-inline` for scripts. Allow only the Turnstile origin as a third party.
- Set real response headers for HSTS, `frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. Apply them to static pages and the API.
- Keep secrets in Cloudflare secrets. Commit only `.env.example`. Nothing secret may reach the client bundle.
- No `set:html` or `innerHTML` with dynamic data.
- External links use `rel="noopener noreferrer"`.
- Commit the lockfile, keep dependencies few, enable Dependabot, and fail CI on high or critical `npm audit` findings.

## Responsive design and accessibility

- Mobile first. Test at 320, 375, 768, 1024, 1440 and 1920 px, plus landscape phones.
- No horizontal scrolling. Giant words scale with `clamp()` and are clipped inside their sections.
- Tap targets at least 44 px. Never rely on hover alone.
- Meet WCAG 2.2 AA: semantic HTML, one `h1` per page, keyboard navigation, visible focus, labelled fields, alt text.
- Decorative giant words are hidden from screen readers when they repeat a heading.
- Mark the Hindi word with `lang="hi"`.

## Performance and SEO

- Lighthouse mobile scores of at least 90 for performance and 95 for accessibility, best practices and SEO.
- Optimised AVIF or WebP images with set dimensions, lazy loaded below the fold.
- Unique titles and descriptions, Open Graph image, sitemap, robots.txt, favicon and Organization structured data.

## Testing and delivery

- Unit tests for validation and the contact endpoint, including bad input, missing Turnstile token, wrong origin and rate limiting.
- Playwright tests for navigation, mobile menu and form on phone and desktop sizes.
- CI runs type check, lint, tests, build and dependency audit.
- A README covering local setup, environment variables, deployment, domain setup, email domain verification (SPF, DKIM, DMARC) and how to add a client.
- Finish with a report listing what was tested, the results, and anything still unverified. Do not claim a check passed unless you ran it.
