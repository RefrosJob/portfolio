// The résumé print page's copy, from the RESUME design's Main frame (rev 3,
// Main.dc.html): the textContent of each child of the sheet, in order, with
// <br> read as a space and whitespace normalised. Source case (`Profile`, not
// the uppercase the CSS shows); adjacent elements' texts run together, exactly
// as textContent gives them. Generated from the frame, not retyped.

export const RESUME_MAIN_COPY = [
  'RE Robert Efros Full-stack engineer, frontend-leaning specialising in React, TypeScript and Node Tallinn, Estoniarefrosjob@gmail.comlinkedin.com/in/robert-efros-67ab95217github.com/RefrosJobrefrosjob.github.io/portfolio',
  'Open to full-time roles and contracts. Based in Tallinn; open to hybrid or remote.',
  "Profile Full-stack engineer with five years on retail betting products for US clients at Coolbet and, most recently, org-structure tools at Yester. I turn detailed designs into fast, polished interfaces and build the services behind them, and I'm always open to new stacks and new kinds of products.",
  'Experience Full-Stack Engineer · YesterAug 2026 → Dec 2026 · Tallinn Built the Positions module: a position catalogue with direct and matrix manager relationships.Built the Structure module: an interactive org-structure builder, from detailed designs.Learned Vue on the job and had code running in production within my first two weeks.Proposed, planned and led a large restructuring of the frontend.Played a significant role in honing and designing Yester’s agentic AI workflow.Upgraded the Node and npm toolchain, fixed dependency vulnerabilities, restored and extended the unit tests. Vue · TypeScript · Node.js · Java Full-Stack Engineer · CoolbetAug 2021 → Aug 2026 · Tallinn Built a retail B2B product suite for several US clients, with deep hardware integration, and the custom systems to deploy and manage it.Took US-market betting features from service design to the frontend.Worked on customer-facing sports-betting apps.Wrote documentation used across teams, took third-line duty with clients, improved tooling and process. TypeScript · Node.js · React · PostgreSQL · HTML / CSS',
  'Projects Agentic AIDelivery pipeline of AI agents, built on Claude Code: eight roles that design, specify, build, review twice, reconcile and test each change in a browser. I approve every design and merge every change; this portfolio was built with it. In progressHouseholdManager suite: a local-first app for chores, schedules, meal planning and shared finances, synced over the home network. Tauri · Vue · Java · PostgreSQL. GamedevGodot projects exploring AI agents for game development itself: Rust with an Entity Component System (ECS) architecture, gameplay systems and tools, tested game logic.',
  'Skills CoreTypeScript · React · Vue · Node.js · PostgreSQL · HTML / CSS AlsoPython · C# / .NET LearningJava · Go · Rust LanguagesRussian C2 · English C1 · Estonian B2',
  'Education Computer Science (Development of Information Systems) · University of Tartu2019 → 2021 Information Systems Development (vocational) · Tallinna Tööstushariduskeskus2015 → 2018',
  'Reference “Robert is a strong systems thinker with excellent debugging instincts.” Martin Bullman, CTO, Yester · contact details on request',
] as const;

/** The section headings, in order. */
export const RESUME_HEADINGS = [
  'Profile',
  'Experience',
  'Projects',
  'Skills',
  'Education',
  'Reference',
] as const;
