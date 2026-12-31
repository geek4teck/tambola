/**
 * Tests for strips: 6 tickets that use every number from 1 to 90 exactly once
 */

const { spawnSync } = require('child_process');
const path = require('path');
const { generateStrip } = require('../index.js');
const { generateStrips } = require('../bin/tambola.js');

const CLI = path.join(__dirname, '..', 'bin', 'tambola.js');
const ALL_NUMBERS = Array.from({ length: 90 }, (_, index) => index + 1);
const LAYOUTS = ['1-10', '1-9'];
const SAMPLE_SIZE = 1500;

const columnOf = (number, layout) =>
  layout === '1-9'
    ? Math.min(Math.floor(number / 10), 8)
    : Math.floor((number - 1) / 10);

// Lists every broken rule, so a failure says what went wrong
const problemsIn = (strip, layout) => {
  const problems = [];
  if (strip.length !== 6) problems.push(`${strip.length} tickets`);

  strip.forEach((ticket, t) => {
    if (ticket.length !== 3) problems.push(`ticket ${t}: rows`);
    ticket.forEach((row, r) => {
      if (row.length !== 9) problems.push(`ticket ${t} row ${r}: cells`);
      if (row.filter(Boolean).length !== 5) {
        problems.push(`ticket ${t} row ${r}: not 5 numbers`);
      }
    });
    for (let c = 0; c < 9; c += 1) {
      const numbers = ticket.map(row => row[c]).filter(Boolean);
      if (numbers.length < 1) problems.push(`ticket ${t} column ${c}: empty`);
      if (numbers.some(number => columnOf(number, layout) !== c)) {
        problems.push(`ticket ${t} column ${c}: range`);
      }
      if (numbers.some((number, i) => i > 0 && number <= numbers[i - 1])) {
        problems.push(`ticket ${t} column ${c}: order`);
      }
    }
  });

  const numbers = strip
    .flat(2)
    .filter(Boolean)
    .sort((a, b) => a - b);
  if (numbers.join() !== ALL_NUMBERS.join()) problems.push('not 1 to 90 once');
  return problems;
};

describe.each(LAYOUTS)('generateStrip() in the %s layout', layout => {
  let sample;

  beforeAll(() => {
    sample = Array.from({ length: SAMPLE_SIZE }, () =>
      generateStrip({ columns: layout })
    );
  });

  test('follows every rule', () => {
    expect(sample.flatMap(strip => problemsIn(strip, layout))).toEqual([]);
  });

  test('favours no ticket', () => {
    const numbers = [1, 45, 90];
    const seen = numbers.map(() => Array(6).fill(0));
    const threes = Array(6).fill(0);
    sample.forEach(strip =>
      strip.forEach((ticket, t) => {
        const cells = ticket.flat();
        numbers.forEach((number, n) => {
          if (cells.includes(number)) seen[n][t] += 1;
        });
        if (ticket[0].some((_, c) => ticket.every(row => row[c]))) {
          threes[t] += 1;
        }
      })
    );

    // Each number lands on each ticket 1 time in 6. The limits are more than
    // 6 standard deviations wide, so chance alone does not fail this.
    seen.flat().forEach(count => {
      expect(Math.abs(count / SAMPLE_SIZE - 1 / 6)).toBeLessThan(0.06);
    });
    // Tickets with 3 numbers in a column are equally common in every position
    expect(Math.min(...threes)).toBeGreaterThan(0);
    expect(
      (Math.max(...threes) - Math.min(...threes)) / SAMPLE_SIZE
    ).toBeLessThan(0.1);
  });
});

describe('generateStrip() options', () => {
  test('uses the 1-10 layout by default, also as a map callback', () => {
    [0, null, undefined, 'x', {}].map(generateStrip).forEach(strip => {
      expect(problemsIn(strip, '1-10')).toEqual([]);
    });
  });

  test('rejects an unknown layout', () => {
    expect(() => generateStrip({ columns: '1-8' })).toThrow(RangeError);
  });
});

describe('generateStrips() formatting', () => {
  const format = options => generateStrips({ count: 1, ...options });

  test('returns JSON for one strip and for several', () => {
    expect(JSON.parse(format({ format: 'json' }))).toHaveLength(6);
    expect(JSON.parse(format({ format: 'json', count: 2 }))).toHaveLength(2);
    expect(format({ format: 'json' })).not.toContain('\n');
    expect(format({ format: 'json', pretty: true })).toContain('\n');
  });

  test('returns the 90 numbers as a table and as CSV', () => {
    ['table', 'csv'].forEach(name => {
      const numbers = format({ format: name })
        .replace(/Ticket \d+/g, '')
        .match(/\d+/g)
        .map(Number)
        .sort((a, b) => a - b);
      expect(numbers).toEqual(ALL_NUMBERS);
    });
  });

  test('labels each strip when there are several', () => {
    expect(format({ format: 'csv', count: 2 })).toContain('Strip 2, Ticket 6');
    expect(format({ format: 'table' })).not.toContain('Strip');
  });

  test('rejects an unknown format', () => {
    expect(() => format({ format: 'pdf' })).toThrow('Unsupported format: pdf');
  });
});

describe('CLI strip', () => {
  const run = (...args) =>
    spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

  test('prints one strip as JSON', () => {
    const result = run('strip', '-f', 'json');
    expect(result.status).toBe(0);
    expect(problemsIn(JSON.parse(result.stdout), '1-10')).toEqual([]);
  });

  test('prints several strips in the chosen layout', () => {
    const result = run('strips', '-c', '3', '-f', 'json', '--columns', '1-9');
    const strips = JSON.parse(result.stdout);
    expect(strips).toHaveLength(3);
    strips.forEach(strip => expect(problemsIn(strip, '1-9')).toEqual([]));
  });

  test('labels the tickets in table and CSV output', () => {
    const labels = text => text.match(/(Strip \d+, )?Ticket \d+/g);
    const one = [1, 2, 3, 4, 5, 6].map(t => `Ticket ${t}`);
    const two = [1, 2].flatMap(s => one.map(label => `Strip ${s}, ${label}`));

    ['table', 'csv'].forEach(format => {
      expect(labels(run('strip', '-f', format).stdout)).toEqual(one);
      expect(labels(run('strip', '-c', '2', '-f', format).stdout)).toEqual(two);
    });
  });

  test('checks its options and is listed in the help text', () => {
    expect(run('strip', '-c', '101').status).toBe(1);
    expect(run('strip', '-f', 'array').stderr).toContain('Unsupported format');
    expect(run('strip', '--columns', '1-8').status).toBe(1);
    expect(run('help').stdout).toContain('strip [options]');
  });
});
