import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleContactPost } from '../../lib/contact-handler';
import { jsonResponse } from '../../lib/security-headers';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  return handleContactPost(request, env);
};

export const ALL: APIRoute = async () => {
  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, { Allow: 'POST' });
};
