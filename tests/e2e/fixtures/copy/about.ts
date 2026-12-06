// The About section's copy, from the design's About frame (SITE rev 7).
// Whitespace is normalised before comparing.

export const ABOUT_COPY = {
  paragraphs: [
    "I'm a full-stack engineer in Tallinn who leans towards the frontend. My favourite part of the job is turning a detailed design into a screen that feels fast and obvious, and I'm just as comfortable in the service or the SQL behind it. React, TypeScript and Node are my specialty, not my limit: I'm always open to learning new stacks and new kinds of products.",
    'At Coolbet I spent five years on retail betting products for US clients: a B2B suite with deep hardware integration, the systems to deploy and manage it, and features taken from service design to the last pixel. At Yester the frontend was Vue, new to me: I learned it on the job, built the Positions and Structure modules in it and led a restructuring of the frontend.',
    'Lately I build with AI agents: a pipeline where agents design, specify, build, review and test each change, and I make the calls.',
  ],
  quote:
    '“Robert is a strong systems thinker with excellent debugging instincts. He is reliable, collaborative and not afraid to challenge a specification when he believes something can be done better. He contributes ideas well beyond his immediate tasks, and his work made the whole team more effective.”',
  author: 'Martin Bullman',
  attribution: 'Martin Bullman · CTO, Yester',
  meta: [
    { title: 'Languages', tags: ['Russian · C2', 'English · C1', 'Estonian · B2'] },
    { title: 'Currently learning', tags: ['Go', 'Java', 'Rust'] },
  ],
} as const;
