// The Lighthouse gate's arithmetic (SITE-024 part 3): the median of several
// runs per category and the check against the bar the user set (Q-028).
// Pure, so it is unit-tested; scripts/lighthouse.ts does the measuring.

export const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'] as const;

export type Category = (typeof CATEGORIES)[number];

/** Scores from 0 to 1, as Lighthouse reports them. */
export type Scores = Record<Category, number>;

export const CATEGORY_LABELS: Record<Category, string> = {
  performance: 'Performance',
  accessibility: 'Accessibility',
  'best-practices': 'Best Practices',
  seo: 'SEO',
};

/** The bar for mobile Lighthouse (Q-028, Acceptance 9). The user's to change, never the gate's. */
export const THRESHOLDS: Scores = {
  performance: 0.9,
  accessibility: 0.95,
  'best-practices': 0.95,
  seo: 0.9,
};

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[mid] as number)
    : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2;
}

/** The median score per category over the runs. */
export function medianScores(runs: Scores[]): Scores {
  if (runs.length === 0) throw new Error('medianScores needs at least one run');
  const out = {} as Scores;
  for (const category of CATEGORIES) {
    out[category] = median(runs.map((run) => run[category]));
  }
  return out;
}

/** A score as Lighthouse shows it: a whole number out of 100. */
const points = (score: number) => Math.round(score * 100);

export type ThresholdResult = { pass: boolean; failures: string[] };

/** Fails for every category whose median is below its threshold, naming score and threshold. */
export function checkThresholds(medians: Scores, thresholds: Scores = THRESHOLDS): ThresholdResult {
  const failures = CATEGORIES.filter(
    (category) => points(medians[category]) < points(thresholds[category]),
  ).map(
    (category) =>
      `${CATEGORY_LABELS[category]} ${points(medians[category])} is below ${points(thresholds[category])}`,
  );
  return { pass: failures.length === 0, failures };
}

/** The table the runner prints: each category's runs, median and threshold. */
export function formatTable(runs: Scores[], medians: Scores, thresholds: Scores = THRESHOLDS) {
  const rows = CATEGORIES.map((category) => {
    const label = CATEGORY_LABELS[category].padEnd(15);
    const each = runs.map((run) => String(points(run[category])).padStart(4)).join('');
    const ok = points(medians[category]) >= points(thresholds[category]) ? 'ok' : 'FAIL';
    return `${label}${each}  | median ${String(points(medians[category])).padStart(3)}  min ${points(thresholds[category])}  ${ok}`;
  });
  return ['Lighthouse (mobile)  runs | median and threshold', ...rows].join('\n');
}
