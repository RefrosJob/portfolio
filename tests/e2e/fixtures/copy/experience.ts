// The Experience section's copy, from the design's Experience frame (SITE rev 7).
// Whitespace is normalised before comparing.

export type EntryCopy = {
  meta: string;
  role: string;
  org: string;
  intro: string | null;
  bullets: readonly string[];
  tags: readonly string[];
  past: boolean;
};

export const EXPERIENCE_COPY: { work: readonly EntryCopy[]; education: readonly EntryCopy[] } = {
  work: [
    {
      meta: 'Aug 2026 → Dec 2026 · Tallinn',
      role: 'Full-Stack Engineer',
      org: 'Yester',
      intro: 'The work shifted to the frontend, in Vue, with some backend in Java.',
      bullets: [
        'Built the Positions module: a position catalogue with direct and matrix manager relationships.',
        'Built the Structure module: an interactive org-structure builder, from detailed designs.',
        'Learned Vue on the job and had code running in production within my first two weeks.',
        'Proposed, planned and led a large restructuring of the frontend.',
        'Played a significant role in honing and designing Yester’s agentic AI workflow.',
        'Upgraded the Node and npm toolchain, fixed dependency vulnerabilities, and restored and extended the unit test suite.',
      ],
      tags: ['Vue', 'TypeScript', 'Node.js', 'Java'],
      past: false,
    },
    {
      meta: 'Aug 2021 → Aug 2026 · Tallinn',
      role: 'Full-Stack Engineer',
      org: 'Coolbet',
      intro: null,
      bullets: [
        'Built a retail B2B product suite for several US clients, with deep hardware integration.',
        'Built the custom systems to deploy and manage it.',
        'Took US-market betting features from service design to the frontend.',
        'Worked on customer-facing sports-betting apps.',
        'Wrote documentation used across teams, took third-line duty with clients, and improved our tooling and process.',
      ],
      tags: ['TypeScript', 'Node.js', 'React', 'PostgreSQL', 'HTML / CSS'],
      past: true,
    },
  ],
  education: [
    {
      meta: '2019 → 2021 · Tartu',
      role: 'Computer Science, Development of Information Systems',
      org: 'University of Tartu, Institute of Computer Science',
      intro: null,
      bullets: [],
      tags: [],
      past: true,
    },
    {
      meta: '2015 → 2018 · Tallinn',
      role: 'Information Systems Development (Software Engineering)',
      org: 'Tallinna Tööstushariduskeskus · vocational',
      intro: null,
      bullets: [],
      tags: [],
      past: true,
    },
  ],
};

export const EDUCATION_HEADING = 'Education';
