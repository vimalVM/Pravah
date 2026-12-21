/**
 * Central site configuration and crisp studio copy.
 * Replace the clearly marked contact placeholders before launching to production.
 */
export const SITE = {
  name: 'Pravah Creative Studio',
  shortName: 'Pravah',
  hindiWord: 'प्रवाह',
  tagline: 'Content, websites and automation in flow.',
  description:
    'Pravah Creative Studio — content creation, social media management, website development and workflow automation.',
  /** Canonical production URL — update before deploying. */
  url: 'https://pravah-creative-studio.parcrestu.workers.dev',
  locale: 'en_IN',

  copy: {
    heroHeadline: 'Brands built to flow.',
    heroSupporting:
      'Content creation, social media management, website development and workflow automation.',
    heroCta: 'Start a project',
    whoWeAre:
      'A three-person creative studio turning scattered content and manual workflows into one clear digital presence.',
    mission:
      'Strong visuals, fast websites and smart systems that help brands look sharp and grow consistently.',
    problemHeading: 'What we fix',
    whyItMatters:
      'Your feed and website are your first impression — make them cohesive, fast and effortless to run.',
    closingScript: 'Thank you.',
    closingLine: "Let's build something unforgettable.",
  },

  /**
   * Direct contact details for Pravah Creative Studio.
   */
  contact: {
    email: 'pravahcreativestudio@gmail.com',
    emailConfigured: true,
    phoneDisplay: '7977314797',
    phoneHref: 'tel:+917977314797',
    whatsappDisplay: '7977314797',
    whatsappHref: 'https://wa.me/917977314797',
    instagramDisplay: '@pravah.cs',
    instagramHref: 'https://www.instagram.com/pravah.cs/',
  },
} as const;
