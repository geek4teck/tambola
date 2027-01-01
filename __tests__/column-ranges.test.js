/**
 * Tests for the two column layouts: '1-10' (default) and '1-9'
 */

const { execFileSync, spawnSync } = require('child_process');
const path = require('path');
const { generateTicket } = require('../index.js');
const { parseOptions, validateOptions } = require('../bin/tambola.js');

const CLI = path.join(__dirname, '..', 'bin', 'tambola.js');
const SAMPLE_SIZE = 2000;

const EXPECTED_RANGES = {
  '1-10': [
    [1, 10],
    [11, 20],
    [21, 30],
    [31, 40],
    [41, 50],
    [51, 60],
    [61, 70],
    [71, 80],
    [81, 90],
  ],
  '1-9': [
    [1, 9],
    [10, 19],
    [20, 29],
    [30, 39],
    [40, 49],
    [50, 59],
    [60, 69],
    [70, 79],
    [80, 90],
  ],
};

// Smallest and largest number seen in each column over many tickets
const observedRanges = options => {
  const seen = Array.from({ length: 9 }, () => []);
  for (let i = 0; i < SAMPLE_SIZE; i += 1) {
    generateTicket(options).forEach(row =>
      row.forEach((cell, column) => cell !== 0 && seen[column].push(cell))
    );
  }
  return seen.map(numbers => [Math.min(...numbers), Math.max(...numbers)]);
};

const expectValidShape = ticket => {
  expect(ticket).toHaveLength(3);
  ticket.forEach(row => {
    expect(row).toHaveLength(9);
    expect(row.filter(cell => cell !== 0)).toHaveLength(5);
  });
  for (let column = 0; column < 9; column += 1) {
    const numbers = ticket.map(row => row[column]).filter(cell => cell !== 0);
    expect(numbers.length).toBeGreaterThanOrEqual(1);
    expect(numbers).toEqual([...new Set(numbers)].sort((a, b) => a - b));
  }
};

describe('Column ranges', () => {
  test.each(['1-10', '1-9'])('%s fills every column edge to edge', columns => {
    expect(observedRanges({ columns })).toEqual(EXPECTED_RANGES[columns]);
  });

  test('uses 1-10 when no option is given', () => {
    expect(observedRanges()).toEqual(EXPECTED_RANGES['1-10']);
  });

  test('1-9 tickets keep the ticket rules', () => {
    for (let i = 0; i < 200; i += 1) {
      expectValidShape(generateTicket({ columns: '1-9' }));
    }
  });

  test('still works as a map callback', () => {
    const tickets = [0, null, undefined, 'x', {}].map(generateTicket);
    expect(tickets).toHaveLength(5);
    tickets.forEach(expectValidShape);
  });

  test.each(['1-8', '', null, 9, 'toString'])(
    'rejects the unknown layout %p',
    columns => {
      expect(() => generateTicket({ columns })).toThrow(RangeError);
    }
  );
});

describe('CLI --columns', () => {
  const run = (...args) =>
    spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

  test('generates 1-9 tickets', () => {
    const output = execFileSync(
      process.execPath,
      [CLI, 'ticket', '-c', '100', '--columns', '1-9', '-f', 'json'],
      { encoding: 'utf8' }
    );
    const tickets = JSON.parse(output);

    expect(tickets).toHaveLength(100);
    tickets.forEach(ticket =>
      ticket.forEach(row =>
        row.forEach((cell, column) => {
          if (cell === 0) return;
          const [min, max] = EXPECTED_RANGES['1-9'][column];
          expect(cell).toBeGreaterThanOrEqual(min);
          expect(cell).toBeLessThanOrEqual(max);
        })
      )
    );
  });

  test('reports an unknown layout and a missing value', () => {
    const unknown = run('ticket', '--columns', '1-8');
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toContain('Supported columns: 1-10, 1-9');

    const missing = run('ticket', '--columns');
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain('--columns needs a value');
  });

  test('is only accepted for tickets', () => {
    const options = parseOptions(['sequence', '--columns', '1-9'], 'sequence');
    expect(() => validateOptions(options, 'sequence')).toThrow(
      '--columns only applies to tickets'
    );
  });

  test('is listed in the help text', () => {
    expect(run('help').stdout).toContain('--columns');
  });
});
