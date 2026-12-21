import { SERVICES } from '../content/services';
import {
  contactSchema,
  MAX_CONTACT_BODY_BYTES,
  stripHeaderControlChars,
} from './contact-schema';
import { jsonResponse } from './security-headers';

export interface ContactHandlerEnv {
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
  ALLOWED_ORIGINS?: string;
  TURNSTILE_HOSTNAMES?: string;
  CONTACT_RATE_LIMITER?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
}

export interface ContactHandlerDeps {
  fetchImpl?: typeof fetch;
  sendEmail?: (args: {
    apiKey: string;
    from: string;
    to: string;
    replyTo: string;
    subject: string;
    text: string;
  }) => Promise<{ ok: boolean }>;
}

const SERVICE_LABEL_MAP = new Map<string, string>(SERVICES.map((s) => [s.id, s.title]));

function parseCsvList(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function getAllowedOrigins(requestUrl: string, env: ContactHandlerEnv): Set<string> {
  const allowed = new Set<string>();
  for (const origin of parseCsvList(env.ALLOWED_ORIGINS)) {
    allowed.add(origin.replace(/\/$/, ''));
  }
  try {
    allowed.add(new URL(requestUrl).origin.toLowerCase());
  } catch {
    // ignore malformed URL
  }
  return allowed;
}

function getExpectedHostnames(requestUrl: string, env: ContactHandlerEnv): Set<string> {
  const hosts = new Set<string>(parseCsvList(env.TURNSTILE_HOSTNAMES));
  if (hosts.size === 0) {
    try {
      hosts.add(new URL(requestUrl).hostname.toLowerCase());
    } catch {
      // ignore
    }
  }
  return hosts;
}

async function readBodyWithinLimit(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false }> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const parsedLength = Number(contentLengthHeader);
    if (!Number.isFinite(parsedLength) || parsedLength < 0 || parsedLength > maxBytes) {
      return { ok: false };
    }
  }

  if (!request.body) {
    return { ok: true, text: '' };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          return { ok: false };
        }
        chunks.push(value);
      }
    }
  } catch {
    return { ok: false };
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, text: new TextDecoder().decode(merged) };
}

async function verifyTurnstile(
  token: string,
  secretKey: string,
  remoteIp: string | null,
  expectedHostnames: Set<string>,
  fetchImpl: typeof fetch,
): Promise<boolean> {
  const form = new URLSearchParams();
  form.set('secret', secretKey);
  form.set('response', token);
  if (remoteIp) form.set('remoteip', remoteIp);

  try {
    const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    if (!res.ok) return false;
    const result = (await res.json()) as { success?: unknown; hostname?: unknown };
    if (result.success !== true) return false;
    if (expectedHostnames.size > 0) {
      if (typeof result.hostname !== 'string') return false;
      if (!expectedHostnames.has(result.hostname.toLowerCase())) return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function defaultSendEmail(
  args: {
    apiKey: string;
    from: string;
    to: string;
    replyTo: string;
    subject: string;
    text: string;
  },
  fetchImpl: typeof fetch,
): Promise<{ ok: boolean }> {
  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${args.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: args.from,
        to: [args.to],
        reply_to: args.replyTo,
        subject: args.subject,
        text: args.text,
      }),
    });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}

/**
 * Pure contact submission handler — decoupled from Astro/Cloudflare globals
 * so every security branch can be unit-tested cleanly.
 * Never logs message contents or personal details.
 */
export async function handleContactPost(
  request: Request,
  env: ContactHandlerEnv,
  deps: ContactHandlerDeps = {},
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse(
      { ok: false, error: 'Method not allowed.' },
      405,
      { Allow: 'POST' },
    );
  }

  const contentType = request.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.startsWith('application/json')) {
    return jsonResponse({ ok: false, error: 'Unsupported content type.' }, 415);
  }

  const origin = request.headers.get('origin');
  const allowedOrigins = getAllowedOrigins(request.url, env);
  if (!origin || !allowedOrigins.has(origin.trim().toLowerCase().replace(/\/$/, ''))) {
    return jsonResponse({ ok: false, error: 'Request origin is not allowed.' }, 403);
  }

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';

  if (env.CONTACT_RATE_LIMITER) {
    try {
      const { success } = await env.CONTACT_RATE_LIMITER.limit({ key: clientIp });
      if (!success) {
        return jsonResponse(
          { ok: false, error: 'Too many requests. Please wait a minute and try again.' },
          429,
          { 'Retry-After': '60' },
        );
      }
    } catch {
      return jsonResponse({ ok: false, error: 'Service temporarily unavailable.' }, 503);
    }
  }

  const bodyRead = await readBodyWithinLimit(request, MAX_CONTACT_BODY_BYTES);
  if (!bodyRead.ok) {
    return jsonResponse({ ok: false, error: 'Request payload is too large.' }, 413);
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(bodyRead.text);
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid request body.' }, 400);
  }

  const parsed = contactSchema.safeParse(rawJson);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return jsonResponse(
      { ok: false, error: 'Please check the highlighted fields.', fieldErrors },
      400,
    );
  }

  const data = parsed.data;

  // Honeypot triggered — pretend success silently without sending email.
  if (data.website && data.website.trim().length > 0) {
    return jsonResponse({ ok: true, message: 'Thank you. Your enquiry has been received.' }, 200);
  }

  const {
    TURNSTILE_SECRET_KEY,
    RESEND_API_KEY,
    CONTACT_TO_EMAIL,
    CONTACT_FROM_EMAIL,
  } = env;

  if (!TURNSTILE_SECRET_KEY || !RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return jsonResponse(
      { ok: false, error: 'Enquiry form is not configured yet. Please email us directly.' },
      503,
    );
  }

  const fetchImpl = deps.fetchImpl ?? fetch;
  const expectedHostnames = getExpectedHostnames(request.url, env);
  const turnstileOk = await verifyTurnstile(
    data.turnstileToken,
    TURNSTILE_SECRET_KEY,
    clientIp === 'unknown' ? null : clientIp,
    expectedHostnames,
    fetchImpl,
  );

  if (!turnstileOk) {
    return jsonResponse(
      { ok: false, error: 'Verification failed. Please try again.' },
      400,
    );
  }

  const safeName = stripHeaderControlChars(data.name);
  const safeEmail = stripHeaderControlChars(data.email);
  const safePhone = stripHeaderControlChars(data.phone);
  const safeBusiness = stripHeaderControlChars(data.businessName);
  const serviceLabel = SERVICE_LABEL_MAP.get(data.service) ?? data.service;
  const safeSubject = stripHeaderControlChars(
    `New enquiry from ${safeName} — ${serviceLabel}`,
  ).slice(0, 180);

  const lines = [
    'New website enquiry — Pravah Creative Studio',
    '---------------------------------------------',
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    `Phone: ${safePhone || 'Not provided'}`,
    `Business: ${safeBusiness || 'Not provided'}`,
    `Service: ${serviceLabel}`,
    '',
    'Message:',
    data.message,
  ];

  const sendFn = deps.sendEmail ?? ((args) => defaultSendEmail(args, fetchImpl));
  const mailResult = await sendFn({
    apiKey: RESEND_API_KEY,
    from: stripHeaderControlChars(CONTACT_FROM_EMAIL),
    to: stripHeaderControlChars(CONTACT_TO_EMAIL),
    replyTo: safeEmail,
    subject: safeSubject,
    text: lines.join('\n'),
  });

  if (!mailResult.ok) {
    return jsonResponse(
      { ok: false, error: 'Could not send your enquiry right now. Please email us directly.' },
      502,
    );
  }

  return jsonResponse(
    { ok: true, message: 'Thank you. Your enquiry has been sent.' },
    200,
  );
}
