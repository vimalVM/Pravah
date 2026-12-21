import { bindings, defineConfig } from '@cloudflare/config/public';

export default defineConfig({
  worker: {
    name: 'pravah-creative-studio',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: '@astrojs/cloudflare/entrypoints/server',
    assets: {
      notFoundHandling: '404-page',
    },
    env: {
      CONTACT_RATE_LIMITER: bindings.rateLimit({
        namespace: '1001',
        simple: {
          limit: 5,
          period: 60,
        },
      }),
      RESEND_API_KEY: bindings.secret(),
      CONTACT_TO_EMAIL: bindings.secret(),
      CONTACT_FROM_EMAIL: bindings.secret(),
      TURNSTILE_SECRET_KEY: bindings.secret(),
      ALLOWED_ORIGINS: bindings.secret(),
      TURNSTILE_HOSTNAMES: bindings.secret(),
    },
  },
});
