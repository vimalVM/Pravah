import { describe, it, expect, vi } from 'vitest';
import {
  handleContactPost,
  type ContactHandlerEnv,
} from '../../src/lib/contact-handler';

const ORIGIN = 'https://pravah-creative.example';
const ENDPOINT = `${ORIGIN}/api/contact`;

const baseEnv: ContactHandlerEnv = {
  RESEND_API_KEY: 're_test_key',
  CONTACT_TO_EMAIL: 'studio@pravah-creative.example',
  CONTACT_FROM_EMAIL: 'website@pravah-creative.example',
  TURNSTILE_SECRET_KEY: 'ts_test_secret',
  ALLOWED_ORIGINS: ORIGIN,
  TURNSTILE_HOSTNAMES: 'pravah-creative.example',
};

const validBody = {
  name: 'Priya Verma',
  email: 'priya@example.com',
  phone: '+91 90000 00000',
  businessName: 'Verma Bakery',
  service: 'website-development',
  message: 'Looking for consistent colors, fonts and post layouts for our feed.',
  consent: true,
  turnstileToken: 'valid-token',
  website: '',
};

function makeRequest(body: unknown, overrides: Partial<RequestInit> = {}, rawBody?: string): Request {
  const headers = new Headers(overrides.headers);
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (!headers.has('Origin')) headers.set('Origin', ORIGIN);
  if (!headers.has('cf-connecting-ip')) headers.set('cf-connecting-ip', '203.0.113.10');

  return new Request(ENDPOINT, {
    method: 'POST',
    ...overrides,
    headers,
    body: overrides.method === 'GET' ? undefined : rawBody ?? JSON.stringify(body),
  });
}

function mockTurnstileFetch(success = true, hostname = 'pravah-creative.example') {
  return vi.fn(async () =>
    new Response(JSON.stringify({ success, hostname }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  ) as unknown as typeof fetch;
}

describe('handleContactPost', () => {
  it('attaches strict security headers to API responses', async () => {
    const res = await handleContactPost(makeRequest({}, { method: 'GET' }), baseEnv);
    expect(res.status).toBe(405);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");
    expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=63072000');
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
  });

  it('rejects non-JSON content types with 415', async () => {
    const res = await handleContactPost(
      makeRequest(validBody, { headers: { 'Content-Type': 'text/plain', Origin: ORIGIN } }),
      baseEnv,
    );
    expect(res.status).toBe(415);
  });

  it('rejects missing or wrong Origin with 403', async () => {
    const wrongOriginReq = makeRequest(validBody, {
      headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    });
    expect((await handleContactPost(wrongOriginReq, baseEnv)).status).toBe(403);

    const noOriginReq = new Request(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validBody),
    });
    expect((await handleContactPost(noOriginReq, baseEnv)).status).toBe(403);
  });

  it('returns 429 when rate limited', async () => {
    const limiter = { limit: vi.fn(async () => ({ success: false })) };
    const res = await handleContactPost(makeRequest(validBody), {
      ...baseEnv,
      CONTACT_RATE_LIMITER: limiter,
    });
    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBe('60');
    expect(limiter.limit).toHaveBeenCalledWith({ key: '203.0.113.10' });
  });

  it('rejects bodies larger than 10 KB with 413', async () => {
    const bigRaw = JSON.stringify({ ...validBody, message: 'x'.repeat(11_000) });
    const res = await handleContactPost(makeRequest({}, {}, bigRaw), baseEnv);
    expect(res.status).toBe(413);
  });

  it('rejects invalid JSON with 400', async () => {
    const res = await handleContactPost(makeRequest({}, {}, '{not json'), baseEnv);
    expect(res.status).toBe(400);
  });

  it('rejects bad input and unknown fields with 400', async () => {
    const res = await handleContactPost(
      makeRequest({ ...validBody, email: 'bad', extraField: 'nope' }),
      baseEnv,
    );
    expect(res.status).toBe(400);
    const data = (await res.json()) as { ok: boolean; fieldErrors?: Record<string, string> };
    expect(data.ok).toBe(false);
    expect(data.fieldErrors).toBeDefined();
  });

  it('silently accepts honeypot submissions without sending email', async () => {
    const sendEmail = vi.fn(async () => ({ ok: true }));
    const fetchImpl = mockTurnstileFetch(true);
    const res = await handleContactPost(
      makeRequest({ ...validBody, website: 'https://spam.example' }),
      baseEnv,
      { fetchImpl, sendEmail },
    );
    expect(res.status).toBe(200);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('rejects missing Turnstile token with 400', async () => {
    const { turnstileToken: _t, ...withoutToken } = validBody;
    const res = await handleContactPost(makeRequest(withoutToken), baseEnv);
    expect(res.status).toBe(400);
  });

  it('rejects failed Turnstile verification or wrong hostname', async () => {
    const failFetch = mockTurnstileFetch(false);
    expect(
      (await handleContactPost(makeRequest(validBody), baseEnv, { fetchImpl: failFetch })).status,
    ).toBe(400);

    const wrongHostFetch = mockTurnstileFetch(true, 'other-domain.example');
    expect(
      (await handleContactPost(makeRequest(validBody), baseEnv, { fetchImpl: wrongHostFetch }))
        .status,
    ).toBe(400);
  });

  it('sends plain-text email with fixed recipient, Reply-To, and stripped headers', async () => {
    const sendEmail = vi.fn<NonNullable<NonNullable<Parameters<typeof handleContactPost>[2]>['sendEmail']>>(
      async () => ({ ok: true }),
    );
    const fetchImpl = mockTurnstileFetch(true);

    const res = await handleContactPost(
      makeRequest({
        ...validBody,
        name: "Priya\r\nBcc: attacker@evil.example",
      }),
      baseEnv,
      { fetchImpl, sendEmail },
    );

    expect(res.status).toBe(200);
    expect(sendEmail).toHaveBeenCalledTimes(1);
    const firstCall = sendEmail.mock.calls[0];
    expect(firstCall).toBeDefined();
    const call = firstCall![0];
    expect(call.to).toBe(baseEnv.CONTACT_TO_EMAIL);
    expect(call.from).toBe(baseEnv.CONTACT_FROM_EMAIL);
    expect(call.replyTo).toBe(validBody.email);
    expect(call.subject).not.toMatch(/[\r\n]/);
    expect(call.text).toContain('Website development');
    expect(call.text).toContain(validBody.message);
  });

  it('masks upstream email errors with a generic 502 message', async () => {
    const sendEmail = vi.fn(async () => ({ ok: false }));
    const fetchImpl = mockTurnstileFetch(true);
    const res = await handleContactPost(makeRequest(validBody), baseEnv, {
      fetchImpl,
      sendEmail,
    });
    expect(res.status).toBe(502);
    const json = (await res.json()) as { error: string };
    expect(json.error).not.toContain('re_test_key');
    expect(json.error).not.toContain('stack');
  });
});
