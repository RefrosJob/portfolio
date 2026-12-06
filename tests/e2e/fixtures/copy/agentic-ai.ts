// The Agentic AI section's copy, from the design's Agentic AI frame (SITE rev 7).
// Whitespace is normalised before comparing.

export const AGENTIC_COPY = {
  paragraphs: [
    'I run my own projects through a delivery pipeline of AI agents, built on Claude Code. Each agent has one job: one designs with me, one writes the specs, one builds each task, two review it independently, one reconciles their findings, and one tests the result in a browser. A secretary agent keeps the board moving.',
    'I stay in charge: I approve every design, answer the product questions and merge every change myself. This page went through the same pipeline.',
  ],
  thinking: { alt: 'A small orange pixel robot, thinking', caption: 'hard at work' },
  steps: [
    { no: '01', name: 'Design', what: 'I approve every design', gate: true },
    { no: '02', name: 'Spec', what: 'Specs and tasks', gate: false },
    { no: '03', name: 'Build', what: 'One agent per task', gate: false },
    { no: '04', name: 'Review', what: 'Two models, reconciled', gate: false },
    { no: '05', name: 'E2E', what: 'Tests in a browser', gate: false },
    { no: '06', name: 'Merge', what: 'I merge, nobody else', gate: true },
  ],
  footer: '8 agent roles · design → spec → secretary → build → 2 reviews → reconcile → E2E',
  legend: 'white = a decision I make',
  screenshot: {
    alt: "PipeBoard showing this project's three epics: BASELINE in design review, RESUME and SITE in design",
    caption: "PipeBoard, the pipeline's dashboard: this very project · usage figures removed",
  },
  privateTitle: 'What stays private',
  privateText:
    "Configs, prompts and code stay private. This shows how the work flows, not how it's wired.",
  done: { alt: 'A small orange pixel robot, hopping happily', caption: 'merged' },
} as const;
