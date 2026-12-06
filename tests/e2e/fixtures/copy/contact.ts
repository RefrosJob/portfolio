// The Contact section's copy, from the design's Contact frame (SITE rev 7),
// with the Résumé button (RESUME-006, once the PDF exists, Q-025).
// Whitespace is normalised before comparing.

export const ADDRESS = 'refrosjob@gmail.com';

export const CONTACT_COPY = {
  offers: [
    {
      kicker: 'Hire me',
      title: 'A full-time role',
      text: "Frontend or full-stack, in React, TypeScript and Node or a stack that's new to me. Based in Tallinn; open to hybrid or remote.",
      button: {
        label: 'Email about a role',
        href: `mailto:${ADDRESS}?subject=Full-time%20role`,
      },
    },
    {
      kicker: 'Contract',
      title: 'A project or a contract',
      text: 'Frontend builds from your designs, full-stack features, backend services, and toolchain or test-suite clean-ups, in React, TypeScript and Node or the stack you already run. Short or ongoing.',
      button: {
        label: 'Email about a project',
        href: `mailto:${ADDRESS}?subject=Contract%20work`,
      },
    },
  ],
  directLabel: 'Or write directly',
  address: ADDRESS,
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  copiedStatus: 'Copied to your clipboard.',
  blockedStatus: 'Copying is blocked here: select the address and press Ctrl+C.',
  profiles: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/robert-efros-67ab95217' },
    { label: 'GitHub', href: 'https://github.com/RefrosJob' },
    { label: 'Résumé (PDF)', href: 'resume.pdf' },
  ],
} as const;
