import type { ServiceItem } from './services';

/**
 * Client portfolio schema.
 *
 * Add real client work (with client permission) under public/images/clients/
 * and register each entry in CLIENTS below.
 */
export interface ClientItem {
  readonly slug: string;
  readonly name: string;
  readonly subtitle?: string;
  readonly description: string;
  readonly services: readonly ServiceItem['id'][];
  readonly thumbnailSrc: string;
  readonly thumbnailAlt: string;
  readonly thumbnailWidth: number;
  readonly thumbnailHeight: number;
  readonly logoSrc?: string;
  readonly logoAlt?: string;
  /** Optional external link (e.g. Instagram reel or client profile). */
  readonly externalUrl?: string;
  readonly externalLabel?: string;
}

export const CLIENTS: readonly ClientItem[] = [
  {
    slug: 'kaavali',
    name: 'Kaavali',
    subtitle: 'Café · Mulund',
    description:
      '1-month social media management — cinematic shoot, scriptwriting, 6 reels & posts. Gained 1,000+ followers in 3 days from one reel (started at 200).',
    services: ['content-creation', 'social-media-management'],
    thumbnailSrc: '/images/clients/kaavali.webp',
    thumbnailAlt: 'Kaavali — Authentic Karnataka flavours logo',
    thumbnailWidth: 1200,
    thumbnailHeight: 675,
    externalUrl: 'https://www.instagram.com/reels/DRoWN8ADTD1/',
    externalLabel: 'Watch reel on Instagram →',
  },
  {
    slug: 'rk-banquet',
    name: 'RK Banquet',
    subtitle: 'Banquet · Kanjur',
    description:
      '1-month social media management — all posts, cinematic shoot, scriptwriting & 4 reels handled by us. Strong response and viewer engagement.',
    services: ['content-creation', 'social-media-management'],
    thumbnailSrc: '/images/clients/rk-banquet.webp',
    thumbnailAlt: 'RK Banquet logo',
    thumbnailWidth: 1200,
    thumbnailHeight: 675,
    externalUrl: 'https://www.instagram.com/rkbanquet_official?lqvp=MTR0NmsxaW4xenlueg%3D%3D',
    externalLabel: 'View on Instagram →',
  },
  {
    slug: 'samvene',
    name: 'Samvene',
    subtitle: 'The Bagel Cafe · Mulund',
    description:
      'Creative ad package for the Mulund store — 3 poster ads and 1 dedicated bagel video ad created end-to-end by Pravah.',
    services: ['content-creation'],
    thumbnailSrc: '/images/clients/samvene.webp',
    thumbnailAlt: 'Samvene — The Bagel Cafe logo',
    thumbnailWidth: 1200,
    thumbnailHeight: 675,
    externalUrl: 'https://drive.google.com/drive/folders/1oz6_jrl1-oQMJQCPm9H2OAICYGXwzvGd',
    externalLabel: 'View work on Drive →',
  },
  {
    slug: 'vinamrasagar-ji-maharaj',
    name: 'Pujya Vinamrasagar Ji Maharaj',
    subtitle: 'Special Reel · Grant Road, Mumbai',
    description:
      'Special reel collaboration with revered Jain spiritual personality Pujya Vinamrasagar Ji Maharaj at Grant Road, Mumbai — celebrating spirituality and tradition.',
    services: ['content-creation'],
    thumbnailSrc: '/images/clients/vinamrasagar-ji-maharaj.webp',
    thumbnailAlt: 'Pujya Vinamrasagar Ji Maharaj',
    thumbnailWidth: 1200,
    thumbnailHeight: 675,
    externalUrl: 'https://www.instagram.com/reels/DavLWPvt9vU/',
    externalLabel: 'Watch reel on Instagram →',
  },
];

export const HAS_CLIENTS = CLIENTS.length > 0;
export const TOTAL_CLIENTS_COUNT = 13;
