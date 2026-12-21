import { describe, it, expect } from 'vitest';
import {
  contactSchema,
  contactClientSchema,
  stripHeaderControlChars,
} from '../../src/lib/contact-schema';

const validPayload = {
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  phone: '+91 98765 43210',
  businessName: 'Studio Test',
  service: 'content-creation' as const,
  message: 'We would love help planning monthly reels and product photos.',
  consent: true as const,
  turnstileToken: 'test-token-123',
  website: '',
};

describe('stripHeaderControlChars', () => {
  it('removes CR, LF, and control characters from header values', () => {
    expect(stripHeaderControlChars("Test\r\nBcc: evil@attacker.test\n\x00")).toBe(
      'Test Bcc: evil@attacker.test',
    );
  });
});

describe('contactSchema', () => {
  it('accepts a valid payload', () => {
    const res = contactSchema.safeParse(validPayload);
    expect(res.success).toBe(true);
  });

  it('accepts payload with optional fields omitted', () => {
    const { phone: _p, businessName: _b, website: _w, ...minimal } = validPayload;
    const res = contactSchema.safeParse(minimal);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.phone).toBe('');
      expect(res.data.businessName).toBe('');
      expect(res.data.website).toBe('');
    }
  });

  it('rejects unknown fields (strict mode)', () => {
    const res = contactSchema.safeParse({ ...validPayload, admin: true });
    expect(res.success).toBe(false);
  });

  it('rejects invalid email addresses', () => {
    const res = contactSchema.safeParse({ ...validPayload, email: 'not-an-email' });
    expect(res.success).toBe(false);
  });

  it('rejects unknown service IDs', () => {
    const res = contactSchema.safeParse({ ...validPayload, service: 'seo-hack' });
    expect(res.success).toBe(false);
  });

  it('rejects consent !== true', () => {
    const res = contactSchema.safeParse({ ...validPayload, consent: false });
    expect(res.success).toBe(false);
  });

  it('enforces max lengths on all fields', () => {
    expect(contactSchema.safeParse({ ...validPayload, name: 'a'.repeat(101) }).success).toBe(false);
    expect(
      contactSchema.safeParse({ ...validPayload, email: `${'a'.repeat(250)}@b.com` }).success,
    ).toBe(false);
    expect(contactSchema.safeParse({ ...validPayload, phone: '1'.repeat(31) }).success).toBe(false);
    expect(
      contactSchema.safeParse({ ...validPayload, businessName: 'b'.repeat(121) }).success,
    ).toBe(false);
    expect(contactSchema.safeParse({ ...validPayload, message: 'm'.repeat(3001) }).success).toBe(
      false,
    );
    expect(
      contactSchema.safeParse({ ...validPayload, turnstileToken: 't'.repeat(2049) }).success,
    ).toBe(false);
  });

  it('rejects missing Turnstile token on server schema, allows omission on client schema', () => {
    const { turnstileToken: _t, ...withoutToken } = validPayload;
    expect(contactSchema.safeParse(withoutToken).success).toBe(false);
    expect(contactClientSchema.safeParse(withoutToken).success).toBe(true);
  });
});
