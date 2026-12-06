// The Projects section's copy, from the design's Projects frame (SITE rev 7).
// Whitespace is normalised before comparing.

export const PROJECTS_COPY = {
  cases: [
    {
      kicker: 'Yester · 2026 · Frontend',
      title: 'An interactive org-structure builder',
      text: 'Detailed designs for a drag-and-drop organisation chart, turned into a fast, polished screen, next to a position catalogue that feeds it.',
      bullets: [
        'Positions with direct and matrix managers',
        'In production within two weeks, in Vue, new to me',
        'Led the frontend restructuring that followed',
      ],
      tags: ['Vue', 'TypeScript', 'Case study'],
    },
    {
      kicker: 'Coolbet · 2021 → 2026 · Full-stack',
      title: 'A retail betting suite for US clients',
      text: 'B2B products for several US clients, wired deep into retail hardware, plus the systems to deploy and manage them.',
      bullets: [
        'US-market features from service design to frontend',
        'Documentation used across teams',
        'Third-line duty with clients',
      ],
      tags: ['TypeScript', 'Node.js', 'React', 'PostgreSQL', 'Case study'],
    },
  ],
  hms: {
    kicker: 'Own project · 2026 · Private',
    title: 'HouseholdManager suite',
    pitch:
      "A local-first suite for running a household: chores, schedules, weekly meal planning and shared finances, synced between the family's devices over the home network. I'm designing and building it with my agentic pipeline.",
    note: 'Private for now: no code or repository yet. Screens are work-in-progress designs with sample data.',
    tags: ['Tauri', 'Vue', 'Java', 'PostgreSQL', 'In progress'],
    screens: [
      {
        caption: 'Chores',
        alt: 'HouseholdManager chores list on a phone, with overdue, done and open chores',
      },
      { caption: 'Weekly meals', alt: 'HouseholdManager weekly meal plan on a phone' },
      {
        caption: 'Sync conflicts',
        alt: 'HouseholdManager chores list showing two sync conflicts waiting for an admin',
      },
    ],
  },
  githubHeading: 'On GitHub',
  repos: [
    {
      kicker: 'GitHub · public repo · this site',
      title: 'RefrosJob/portfolio',
      text: 'This site. Designed, specified, built, reviewed and tested by my agentic pipeline, with every design and merge approved by me.',
      tags: ['Agentic AI', 'Design system'],
    },
    {
      kicker: 'GitHub · going public soon',
      title: 'More on the way',
      text: 'The HouseholdManager suite goes public once it is ready. Until then it stays private.',
      tags: ['Soon'],
    },
  ],
  repoLink: { label: 'View on GitHub', href: 'https://github.com/RefrosJob/portfolio' },
} as const;
