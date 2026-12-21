/// <reference types="astro/client" />

declare module 'cloudflare:workers' {
  export interface RateLimiter {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  }

  export interface Env {
    RESEND_API_KEY?: string;
    CONTACT_TO_EMAIL?: string;
    CONTACT_FROM_EMAIL?: string;
    TURNSTILE_SECRET_KEY?: string;
    ALLOWED_ORIGINS?: string;
    TURNSTILE_HOSTNAMES?: string;
    CONTACT_RATE_LIMITER?: RateLimiter;
  }

  export const env: Env;
}
