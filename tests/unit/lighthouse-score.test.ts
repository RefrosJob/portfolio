import { describe, expect, it } from 'vitest';
import {
  checkThresholds,
  formatTable,
  medianScores,
  type Scores,
  THRESHOLDS,
} from '../../scripts/lighthouse-score';

const run = (performance: number, rest = 1): Scores => ({
  performance,
  accessibility: rest,
  'best-practices': rest,
  seo: rest,
});

describe('Lighthouse bar', () => {
  it('Median per category: 0.88, 0.93 and 0.91 give 0.91', () => {
    const medians = medianScores([run(0.88), run(0.93), run(0.91)]);
    expect(medians.performance).toBe(0.91);
    expect(medians.accessibility).toBe(1);
  });

  it('takes each category on its own', () => {
    const medians = medianScores([
      { performance: 0.9, accessibility: 0.97, 'best-practices': 0.96, seo: 1 },
      { performance: 0.95, accessibility: 0.9, 'best-practices': 1, seo: 0.92 },
      { performance: 0.92, accessibility: 1, 'best-practices': 0.93, seo: 0.91 },
    ]);
    expect(medians).toEqual({
      performance: 0.92,
      accessibility: 0.97,
      'best-practices': 0.96,
      seo: 0.92,
    });
  });

  it('refuses an empty list of runs', () => {
    expect(() => medianScores([])).toThrow(/at least one run/);
  });

  it('Below a threshold fails: Performance 0.89 is named with its score and threshold', () => {
    const result = checkThresholds(run(0.89));
    expect(result.pass).toBe(false);
    expect(result.failures).toEqual(['Performance 89 is below 90']);
  });

  it('names every category below its threshold', () => {
    const result = checkThresholds({
      performance: 1,
      accessibility: 0.94,
      'best-practices': 0.5,
      seo: 0.89,
    });
    expect(result.pass).toBe(false);
    expect(result.failures).toEqual([
      'Accessibility 94 is below 95',
      'Best Practices 50 is below 95',
      'SEO 89 is below 90',
    ]);
  });

  it('At the thresholds passes: 0.90, 0.95, 0.95 and 0.90', () => {
    const result = checkThresholds({
      performance: 0.9,
      accessibility: 0.95,
      'best-practices': 0.95,
      seo: 0.9,
    });
    expect(result).toEqual({ pass: true, failures: [] });
  });

  it('keeps the bar the user set (Q-028)', () => {
    expect(THRESHOLDS).toEqual({
      performance: 0.9,
      accessibility: 0.95,
      'best-practices': 0.95,
      seo: 0.9,
    });
  });

  it('prints the four medians with their thresholds', () => {
    const runs = [run(0.88), run(0.93), run(0.91)];
    const table = formatTable(runs, medianScores(runs));
    expect(table).toMatch(/Performance\s+88\s+93\s+91\s+\| median\s+91\s+min 90\s+ok/);
    expect(table).toMatch(/SEO .*median 100\s+min 90\s+ok/);
    expect(formatTable([run(0.5)], run(0.5))).toMatch(/Performance .*FAIL/);
  });
});
