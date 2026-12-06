// Copies the design system's v1 sources from the vault into design-system/
// and records where they came from. Run by hand when a new DS version ships:
//   npm run ds:sync -- "<vault>/Design/system/project" [--version <DS version>]
// Never in CI (CI has no vault).
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const versionFlag = args.indexOf('--version');
const explicitVersion = versionFlag === -1 ? undefined : args[versionFlag + 1];
const sourceDir = args.find(
  (arg, i) => !arg.startsWith('--') && (versionFlag === -1 || i !== versionFlag + 1),
);

if (!sourceDir || (versionFlag !== -1 && !explicitVersion)) {
  console.error(
    'usage: npm run ds:sync -- <vault DS project folder> [--version <DS artifact version>]',
  );
  process.exit(1);
}

const from = resolve(sourceDir);
const files = [
  { src: join(from, 'tokens.json'), dest: 'tokens.json' },
  { src: join(from, 'components', 'bundle.css'), dest: 'bundle.css' },
];
for (const { src } of files) {
  if (!existsSync(src)) {
    console.error(`missing ${src}`);
    process.exit(1);
  }
}

/** The DS artifact's live version as Design/README.md records it (`Live version <id>`). */
function versionFromReadme(): string | undefined {
  const readme = join(from, '..', '..', 'README.md');
  if (!existsSync(readme)) return undefined;
  const match = /Live version (\S+?)[\s|.,;)]/.exec(readFileSync(readme, 'utf8'));
  return match?.[1];
}

const version = explicitVersion ?? versionFromReadme() ?? 'unknown';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(root, 'design-system');

for (const { src, dest } of files) copyFileSync(src, join(target, dest));

const date = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(target, 'SOURCE.md'),
  `# Design system source

Vendored copies of design system **Efros Portfolio v1 (Hex)**. Do not edit them
here: change the design system, then re-sync.

| | |
|---|---|
| Source | \`${from}\` |
| Files | \`tokens.json\` ← \`tokens.json\`; \`bundle.css\` ← \`components/bundle.css\` (byte-for-byte) |
| DS artifact version | \`${version}\` |
| Synced | ${date} |

Re-sync: \`npm run ds:sync -- "<vault>/Design/system/project" [--version <id>]\`.
The site's CSS is generated from these files by \`npm run ds\` (before \`dev\` and \`build\`).
`,
);
console.log(`design system: synced ${from} (version ${version}, ${date})`);
