/**
 * Studio team schema.
 * Add roles, short bios, and Team member 3 details when ready.
 */
export interface TeamMember {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly bio: string;
  /** Optional local image path under /public (e.g. '/images/team/member-1.webp'). */
  readonly photoSrc?: string;
  readonly photoAlt?: string;
  readonly photoWidth?: number;
  readonly photoHeight?: number;
  readonly isPlaceholder?: boolean;
}

export const TEAM: readonly TeamMember[] = [
  {
    id: 'sagar-singh-mehta',
    name: 'Sagar Singh Mehta',
    role: '',
    bio: '',
    photoSrc: '/images/team/sagar-singh-mehta.webp',
    photoAlt: 'Portrait of Sagar Singh Mehta',
    photoWidth: 900,
    photoHeight: 744,
  },
  {
    id: 'vimal-vijayan',
    name: 'Vimal Vijayan',
    role: '',
    bio: '',
    photoSrc: '/images/team/vimal-vijayan.webp',
    photoAlt: 'Portrait of Vimal Vijayan',
    photoWidth: 351,
    photoHeight: 308,
  },
  {
    id: 'nirmit-gala',
    name: 'Nirmit Gala',
    role: '',
    bio: '',
    photoSrc: '/images/team/nirmit-gala.webp',
    photoAlt: 'Portrait of Nirmit Gala',
    photoWidth: 623,
    photoHeight: 578,
  },
];
