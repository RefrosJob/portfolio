// The Gamedev section's copy, from the design's Gamedev frame (SITE rev 7).
// Whitespace is normalised before comparing.

export const GAMEDEV_COPY = {
  label: '05 // Gamedev',
  title: 'Games, built with agents',
  paragraphs: [
    "I've started several projects in Godot to explore what AI agents can do for game development itself: Rust with an Entity Component System (ECS) architecture, building gameplay systems and tools, and testing game logic.",
    'No AI-generated art or assets. The experiment is the development itself.',
  ],
  chips: ['Godot', 'Rust', 'ECS', 'Agentic AI'],
  mascot: { alt: 'A small blue pixel robot, asleep', caption: 'asleep until launch' },
  sub: 'Projects · coming soon',
  levels: [
    { no: 'LVL 01', title: 'Coming soon', hint: 'A Godot project, in development' },
    { no: 'LVL 02', title: 'Coming soon', hint: 'A Godot project, in development' },
    { no: 'LVL 03', title: 'Coming soon', hint: 'A Godot project, in development' },
  ],
} as const;
