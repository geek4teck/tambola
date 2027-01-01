/**
 * Tests for checkTicket()
 */

const { checkTicket, generateTicket, getDrawSequence } = require('../index.js');

const TICKET = [
  [2, 0, 22, 0, 0, 56, 0, 71, 81],
  [0, 13, 0, 34, 45, 0, 65, 0, 88],
  [7, 19, 0, 39, 0, 59, 67, 0, 0],
];
const TOP = [2, 22, 56, 71, 81];
const MIDDLE = [13, 34, 45, 65, 88];
const BOTTOM = [7, 19, 39, 59, 67];
const NO_WINS = {
  earlyFive: null,
  topRow: null,
  middleRow: null,
  bottomRow: null,
  corners: null,
  fullHouse: null,
};

describe('checkTicket()', () => {
  test('has no wins before the first call', () => {
    expect(checkTicket(TICKET, [])).toEqual(NO_WINS);
  });

  test('gives the call that completed each win', () => {
    // 90 is not on the ticket, so every win comes one call later
    const called = [90, ...TOP, ...MIDDLE, ...BOTTOM];

    expect(checkTicket(TICKET, called)).toEqual({
      earlyFive: 6,
      topRow: 6,
      middleRow: 11,
      bottomRow: 16,
      corners: 16,
      fullHouse: 16,
    });
  });

  test('early five needs any 5 numbers', () => {
    expect(checkTicket(TICKET, [2, 13, 7, 81]).earlyFive).toBe(null);
    expect(checkTicket(TICKET, [2, 13, 7, 81, 67])).toEqual({
      ...NO_WINS,
      earlyFive: 5,
      corners: 5,
    });
  });

  test('corners are the first and last numbers of the top and bottom rows', () => {
    expect(checkTicket(TICKET, [67, 81, 7, 2]).corners).toBe(4);
    expect(checkTicket(TICKET, [67, 81, 7]).corners).toBe(null);
  });

  test('numbers that are not on the ticket change nothing', () => {
    expect(checkTicket(TICKET, [1, 3, 4, 5, 6, 8, 9])).toEqual(NO_WINS);
  });

  test('a number called twice counts once', () => {
    expect(checkTicket(TICKET, [2, 2, 2, 2, 2, 2]).earlyFive).toBe(null);
  });

  test('matches a simple replay of whole games', () => {
    for (let game = 0; game < 200; game += 1) {
      const ticket = generateTicket({ columns: game % 2 ? '1-9' : '1-10' });
      const called = getDrawSequence();
      const wins = checkTicket(ticket, called);
      const firstCallWith = isWon => {
        for (let calls = 1; calls <= 90; calls += 1) {
          const marked = new Set(called.slice(0, calls));
          if (isWon(number => marked.has(number))) return calls;
        }
        return null;
      };
      const rows = ticket.map(row => row.filter(Boolean));

      expect(wins.topRow).toBe(firstCallWith(has => rows[0].every(has)));
      expect(wins.middleRow).toBe(firstCallWith(has => rows[1].every(has)));
      expect(wins.bottomRow).toBe(firstCallWith(has => rows[2].every(has)));
      expect(wins.fullHouse).toBe(firstCallWith(has => rows.flat().every(has)));
      expect(wins.earlyFive).toBe(
        firstCallWith(has => rows.flat().filter(has).length === 5)
      );
    }
  });

  test('rejects anything that is not a ticket and a list of calls', () => {
    [undefined, [], [1, 2, 3], [[2], [13], [7]], [[], [], []]].forEach(ticket =>
      expect(() => checkTicket(ticket, [])).toThrow('ticket must be')
    );
    [undefined, null, 5, '5'].forEach(called =>
      expect(() => checkTicket(TICKET, called)).toThrow('calledNumbers must be')
    );
  });
});
