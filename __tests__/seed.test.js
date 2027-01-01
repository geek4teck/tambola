/**
 * Tests for withSeed(): the same seed gives the same tickets and draws
 */

const tambola = require('../index.js');
const {
  generateSequences,
  generateStrips,
  generateTickets,
  parseOptions,
  validateOptions,
} = require('../bin/tambola.js');
const {
  validateDrawSequence,
  validateTambolaTicket,
} = require('./test-helpers.js');

const play = seed => {
  const game = tambola.withSeed(seed);
  return [
    game.generateTicket(),
    game.generateTicket({ columns: '1-9' }),
    game.generateStrip(),
    game.getDrawSequence(),
  ];
};

describe('withSeed()', () => {
  test('repeats the same game for the same seed', () => {
    expect(play('diwali-2027')).toEqual(play('diwali-2027'));
    expect(play(42)).toEqual(play(42));
  });

  test('gives another game for another seed', () => {
    const games = ['a', 'b', 'A', 'a ', '', 1, 2, -1, 1.5].map(seed =>
      JSON.stringify(play(seed))
    );
    expect(new Set(games).size).toBe(games.length);
  });

  test('gives a new ticket on every call', () => {
    const game = tambola.withSeed('party');
    const tickets = Array.from({ length: 200 }, () =>
      JSON.stringify(game.generateTicket())
    );
    expect(new Set(tickets).size).toBe(200);
  });

  test('two games do not affect each other or Math.random()', () => {
    const [ticket] = play('one');
    const random = jest.spyOn(Math, 'random');
    const one = tambola.withSeed('one');
    const two = tambola.withSeed('two');
    two.generateTicket();

    expect(one.generateTicket()).toEqual(ticket);
    expect(random).not.toHaveBeenCalled();
  });

  test('follows the ticket and draw rules', () => {
    for (let seed = 0; seed < 300; seed += 1) {
      const game = tambola.withSeed(seed);
      const tickets = [game.generateTicket(), ...game.generateStrip()];
      expect(tickets.flatMap(t => validateTambolaTicket(t).errors)).toEqual([]);
      expect(validateDrawSequence(game.getDrawSequence()).errors).toEqual([]);
    }
  });

  test('every number is as likely to be called first', () => {
    const first = Array(90).fill(0);
    for (let seed = 0; seed < 9000; seed += 1) {
      first[tambola.withSeed(seed).getDrawSequence()[0] - 1] += 1;
    }
    // About 100 each, and the limits are more than 6 standard deviations away
    expect(Math.min(...first)).toBeGreaterThan(40);
    expect(Math.max(...first)).toBeLessThan(165);
  });

  // If this fails, tickets that people already made can no longer be repeated
  test('keeps giving the same result in new versions', () => {
    const game = tambola.withSeed('tambola');
    expect(game.generateTicket()).toEqual([
      [0, 18, 0, 36, 0, 0, 66, 73, 81],
      [1, 0, 26, 39, 41, 0, 0, 75, 0],
      [0, 0, 0, 40, 0, 58, 70, 79, 82],
    ]);
    expect(game.getDrawSequence().slice(0, 10)).toEqual([
      89, 25, 46, 45, 58, 36, 27, 50, 35, 54,
    ]);
    expect(game.generateStrip()[5][2]).toEqual([8, 14, 0, 36, 42, 0, 0, 0, 90]);
  });

  test.each([undefined, null, NaN, Infinity, {}, [], true])(
    'rejects the seed %p',
    seed => {
      expect(() => tambola.withSeed(seed)).toThrow(TypeError);
    }
  );
});

describe('CLI --seed', () => {
  const options = (...args) => {
    const parsed = parseOptions(args, args[0]);
    validateOptions(parsed, args[0]);
    return parsed;
  };

  test.each([
    ['ticket', generateTickets],
    ['strip', generateStrips],
    ['sequence', generateSequences],
  ])('repeats the output of %s', (command, generate) => {
    const make = seed =>
      generate(options(command, '-c', '3', '-f', 'json', '--seed', seed));

    expect(make('party')).toBe(make('party'));
    expect(make('party')).not.toBe(make('other'));
    expect(new Set(JSON.parse(make('party')).map(String)).size).toBe(3);
  });

  test('needs a value', () => {
    expect(() => options('ticket', '--seed')).toThrow('--seed needs a value');
  });
});
