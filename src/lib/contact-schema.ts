import { z } from 'zod';
import { SERVICE_IDS } from '../content/services';

export const MAX_CONTACT_BODY_BYTES = 10_240; // 10 KB hard cap

/**
 * Strip CR, LF and other ASCII control characters from values used in email headers.
 */
export function stripHeaderControlChars(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\r\n\u0000-\u001f\u007f]+/g, ' ').trim();
}

export const contactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Please enter your name.')
      .max(100, 'Name must be 100 characters or fewer.'),
    email: z
      .string()
      .trim()
      .min(1, 'Please enter your email address.')
      .max(254, 'Email address must be 254 characters or fewer.')
      .pipe(z.email('Please enter a valid email address.')),
    phone: z
      .string()
      .trim()
      .max(30, 'Phone number must be 30 characters or fewer.')
      .optional()
      .default(''),
    businessName: z
      .string()
      .trim()
      .max(120, 'Business name must be 120 characters or fewer.')
      .optional()
      .default(''),
    service: z.enum(SERVICE_IDS, {
      message: 'Please select a service you are interested in.',
    }),
    message: z
      .string()
      .trim()
      .min(10, 'Please share a short note (at least 10 characters).')
      .max(3000, 'Message must be 3,000 characters or fewer.'),
    consent: z.literal(true, {
      message: 'Please confirm you agree to our privacy notice.',
    }),
    turnstileToken: z
      .string()
      .trim()
      .min(1, 'Please complete the verification check.')
      .max(2048, 'Verification token is invalid.'),
    /** Honeypot field — must stay empty for real submissions. */
    website: z.string().max(200).optional().default(''),
  })
  .strict();

export type ContactPayload = z.infer<typeof contactSchema>;

/** Client-side subset before Turnstile token is attached on submit. */
export const contactClientSchema = contactSchema.omit({ turnstileToken: true });
