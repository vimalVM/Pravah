export interface ServiceItem {
  readonly id:
    | 'content-creation'
    | 'social-media-management'
    | 'website-development'
    | 'workflow-automation';
  readonly title: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly indexLabel: string;
}

export interface ProcessStep {
  readonly step: number;
  readonly title: string;
  readonly detail: string;
}

export const SERVICES: readonly ServiceItem[] = [
  {
    id: 'content-creation',
    title: 'Content creation',
    summary: 'Reels, photos, edits and brand-ready post design.',
    highlights: ['Reels & short-form video', 'Product & brand shoots', 'Post & carousel design'],
    indexLabel: '01',
  },
  {
    id: 'social-media-management',
    title: 'Social media management',
    summary: 'Consistent posting, captions, stories and growth strategy.',
    highlights: ['Content calendar & posting', 'Captions & story planning', 'Weekly insights report'],
    indexLabel: '02',
  },
  {
    id: 'website-development',
    title: 'Website development',
    summary: 'Fast, responsive websites built to convert visitors.',
    highlights: ['Custom design & mobile-first build', 'SEO & speed tuned', 'Contact & lead capture'],
    indexLabel: '03',
  },
  {
    id: 'workflow-automation',
    title: 'Workflow automation',
    summary: 'Smart automations that cut manual tasks and save hours.',
    highlights: ['Lead & enquiry routing', 'Content & reporting flows', 'Tool-to-tool integrations'],
    indexLabel: '04',
  },
];

export const SERVICE_IDS = SERVICES.map((s) => s.id) as [
  ServiceItem['id'],
  ...ServiceItem['id'][],
];

export const PROBLEMS: readonly string[] = [
  'Low reach',
  'Irregular posting',
  'Weak visual identity',
  'Manual busywork',
];

export const DIFFERENTIATORS: readonly string[] = [
  'Quality over quantity',
  'Cinematic visuals',
  'Strategy-backed consistency',
  'Built around your brand',
];

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    step: 1,
    title: 'Discover',
    detail: 'Goals, brand voice and bottlenecks.',
  },
  {
    step: 2,
    title: 'Plan',
    detail: 'Concepts, calendar and architecture.',
  },
  {
    step: 3,
    title: 'Create',
    detail: 'Shoots, design, code and flows.',
  },
  {
    step: 4,
    title: 'Launch & refine',
    detail: 'Publish, automate and track weekly.',
  },
];
