// The landing's copy, from the design's Landing frame (SITE rev 7).
// Whitespace is normalised before comparing (see landing.spec.ts).

export const LANDING_COPY = {
  status: 'Open to work · full-time & contracts · Tallinn',
  name: 'Robert Efros',
  role: ['Full-stack engineer, frontend-leaning', 'specialising in React, TypeScript and Node'],
  lede: "I turn detailed designs into fast, polished interfaces and build the services behind them, and I'm always open to new stacks and new kinds of products. Five years on betting products for US clients at Coolbet; most recently, org-structure tools at Yester.",
  ctas: [
    { label: 'Email me', href: 'mailto:refrosjob@gmail.com' },
    { label: 'Résumé (PDF)', href: 'resume.pdf' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/robert-efros-67ab95217' },
    { label: 'GitHub', href: 'https://github.com/RefrosJob' },
  ],
  chipsLabel: 'Stack: core, then currently learning',
  coreChips: [
    'TypeScript',
    'React',
    'Vue',
    'Node.js',
    'PostgreSQL',
    'HTML / CSS',
    'Python',
    'C# / .NET',
  ],
  learningChips: ['Java', 'Go', 'Rust'],
  portraitAlt: 'Robert Efros',
  facts: [
    { value: '5 yrs', label: 'Full-stack at Coolbet: retail betting products for US clients' },
    {
      value: '2 wks',
      label: 'From joining Yester to code in production, in Vue, a framework new to me',
    },
    { value: '8 roles', label: 'In my agentic delivery pipeline, from design to browser tests' },
    { value: '3 langs', label: 'Russian C2 · English C1 · Estonian B2' },
  ],
} as const;
