/**
 * @fileoverview Tambola/Housie Ticket Generator
 *
 * This module provides functionality to generate standard Tambola tickets
 * and draw sequences.
 *
 * @author Vishal Goyal
 * @version 4.4.0
 * @license MIT
 */

const { ticketsToHtml } = require('./lib/html.js');

// Constants for game configuration
const TICKET_CONFIG = {
  ROWS: 3,
  COLUMNS: 9,
  NUMBERS_PER_ROW: 5,
  BLANKS_PER_ROW: 4,
  MIN_NUMBER: 1,
  MAX_NUMBER: 90,
  NUMBERS_PER_COLUMN_MIN: 1,
  NUMBERS_PER_COLUMN_MAX: 3,
  TICKETS_PER_STRIP: 6,
};

// Column layouts, named after the range of the first column
const COLUMN_RANGES = {
  '1-10': [
    { min: 1, max: 10 },
    { min: 11, max: 20 },
    { min: 21, max: 30 },
    { min: 31, max: 40 },
    { min: 41, max: 50 },
    { min: 51, max: 60 },
    { min: 61, max: 70 },
    { min: 71, max: 80 },
    { min: 81, max: 90 },
  ],
  '1-9': [
    { min: 1, max: 9 },
    { min: 10, max: 19 },
    { min: 20, max: 29 },
    { min: 30, max: 39 },
    { min: 40, max: 49 },
    { min: 50, max: 59 },
    { min: 60, max: 69 },
    { min: 70, max: 79 },
    { min: 80, max: 90 },
  ],
};

const DEFAULT_COLUMNS = '1-10';

/**
 * Finds the column ranges for a layout name
 *
 * @param {string} [columns='1-10'] - Layout name: '1-10' or '1-9'
 * @returns {{min: number, max: number}[]} Range of each of the 9 columns
 * @throws {RangeError} If the layout is not known
 */
const getColumnRanges = (columns = DEFAULT_COLUMNS) => {
  if (!Object.keys(COLUMN_RANGES).includes(columns)) {
    throw new RangeError(
      `Unsupported columns: ${columns}. Supported columns: ${Object.keys(COLUMN_RANGES).join(', ')}`
    );
  }
  return COLUMN_RANGES[columns];
};

// Where the randomness comes from. withSeed() swaps it while it generates
let random = () => Math.random();

/**
 * Generates a random integer between min and max (inclusive)
 *
 * @param {number} min - Minimum value (inclusive)
 * @param {number} max - Maximum value (inclusive)
 * @returns {number} Random integer between min and max
 *
 * @example
 * randomInteger(1, 10); // Returns a number between 1 and 10
 */
const randomInteger = (min, max) => {
  const minCeiled = Math.ceil(min);
  const maxFloored = Math.floor(max);
  return Math.floor(random() * (maxFloored - minCeiled + 1)) + minCeiled;
};

/**
 * Generates an array of unique random numbers
 *
 * @param {number} min - Minimum value (inclusive)
 * @param {number} max - Maximum value (inclusive)
 * @param {number} count - Number of unique numbers to generate
 * @param {boolean} [sort=true] - Whether to sort the result
 * @returns {number[]} Array of unique random numbers
 *
 * @example
 * generateUniqueRandomNumbers(1, 90, 5); // Returns 5 unique numbers between 1-90
 */
const generateUniqueRandomNumbers = (min, max, count, sort = true) => {
  const numbers = new Set();

  while (numbers.size < count) {
    const randomNum = randomInteger(min, max);
    numbers.add(randomNum);
  }

  const result = Array.from(numbers);
  return sort ? result.sort((a, b) => a - b) : result;
};

/**
 * Returns a shuffled copy of an array (Fisher-Yates)
 *
 * @param {Array} items - Items to shuffle
 * @returns {Array} New array with the same items in random order
 */
const shuffle = items => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInteger(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

/**
 * Validates if a ticket follows Tambola rules
 *
 * @param {number[][]} ticket - 3x9 ticket array
 * @returns {boolean} True if ticket needs regeneration, false if valid
 *
 * @example
 * const ticket = [[1, 0, 21, 0, 0, 51, 0, 71, 81], ...];
 * const needsRegeneration = validateTicket(ticket);
 */
const validateTicket = ticket => {
  for (let rowIndex = 0; rowIndex < TICKET_CONFIG.ROWS; rowIndex += 1) {
    const row = ticket[rowIndex];
    const blankCount = row.filter(cell => cell === 0).length;

    if (blankCount !== TICKET_CONFIG.BLANKS_PER_ROW) {
      return true; // Needs regeneration
    }
  }

  return false; // Valid ticket
};

/**
 * Creates an empty ticket template
 *
 * @returns {number[][]} 3x9 array filled with zeros
 */
const createEmptyTicket = () =>
  Array.from({ length: TICKET_CONFIG.ROWS }, () =>
    Array(TICKET_CONFIG.COLUMNS).fill(0)
  );

/**
 * Generates a valid Tambola ticket
 *
 * The generated ticket will have:
 * - 3 rows and 9 columns
 * - Exactly 5 numbers per row
 * - Numbers in the column ranges of the chosen layout
 * - Numbers in ascending order within each column
 * - No duplicate numbers in any column
 *
 * @param {object} [options] - Ticket options
 * @param {string} [options.columns='1-10'] - Column layout: '1-10' (1-10, 11-20
 *   ... 81-90) or '1-9' (1-9, 10-19 ... 80-90)
 * @returns {number[][]} Valid 3x9 Tambola ticket
 * @throws {RangeError} If options.columns is not a known layout
 *
 * @example
 * const ticket = generateTicket();
 * console.log(ticket);
 * // Output: [[2, 0, 22, 0, 0, 56, 0, 71, 81], [0, 13, 0, 34, 45, 0, 65, 0, 88], [7, 19, 0, 39, 0, 59, 67, 0, 0]]
 */
const generateTicket = (options = {}) => {
  const columnRanges = getColumnRanges(options ? options.columns : undefined);
  let isValidTicket = false;
  let ticket;

  while (!isValidTicket) {
    // Initialize ticket structure
    ticket = createEmptyTicket();

    // Determine how many numbers each column will have (1-3): start with the
    // minimum, then add the rest to random columns that still have room
    const columnNumberCounts = Array(TICKET_CONFIG.COLUMNS).fill(
      TICKET_CONFIG.NUMBERS_PER_COLUMN_MIN
    );
    let numbersToPlace =
      TICKET_CONFIG.ROWS * TICKET_CONFIG.NUMBERS_PER_ROW -
      TICKET_CONFIG.COLUMNS * TICKET_CONFIG.NUMBERS_PER_COLUMN_MIN;

    while (numbersToPlace > 0) {
      const columnIndex = randomInteger(0, TICKET_CONFIG.COLUMNS - 1);

      if (
        columnNumberCounts[columnIndex] < TICKET_CONFIG.NUMBERS_PER_COLUMN_MAX
      ) {
        columnNumberCounts[columnIndex] += 1;
        numbersToPlace -= 1;
      }
    }

    // Generate positions for numbers in each column
    const columnPositions = columnNumberCounts.map(count =>
      generateUniqueRandomNumbers(0, 2, count)
    );

    // Fill ticket with numbers
    columnPositions.forEach((positions, columnIndex) => {
      const { min, max } = columnRanges[columnIndex];
      const numbers = generateUniqueRandomNumbers(min, max, positions.length);

      positions.forEach((rowIndex, numberIndex) => {
        ticket[rowIndex][columnIndex] = numbers[numberIndex];
      });
    });

    // Validate ticket
    isValidTicket = !validateTicket(ticket);
  }

  return ticket;
};

/**
 * Decides how many numbers each ticket of a strip has in each column
 *
 * Every ticket starts with 1 number per column. The numbers left over are
 * shuffled and dealt out evenly, and dealt again if a column gets more than 3.
 *
 * @param {number[]} columnSizes - How many numbers each column has in total
 * @returns {number[][]} Numbers per column (1-3) for each of the 6 tickets
 */
const dealColumnCounts = columnSizes => {
  const {
    TICKETS_PER_STRIP,
    COLUMNS,
    NUMBERS_PER_COLUMN_MIN,
    NUMBERS_PER_COLUMN_MAX,
  } = TICKET_CONFIG;
  // One entry per left-over number, holding the index of its column
  const leftOver = columnSizes.flatMap((size, columnIndex) =>
    Array(size - TICKETS_PER_STRIP * NUMBERS_PER_COLUMN_MIN).fill(columnIndex)
  );
  let counts;

  do {
    counts = Array.from({ length: TICKETS_PER_STRIP }, () =>
      Array(COLUMNS).fill(NUMBERS_PER_COLUMN_MIN)
    );
    shuffle(leftOver).forEach((columnIndex, i) => {
      counts[i % TICKETS_PER_STRIP][columnIndex] += 1;
    });
  } while (counts.flat().some(count => count > NUMBERS_PER_COLUMN_MAX));

  return counts;
};

/**
 * Places the numbers of each column in random rows, with 5 numbers per row
 *
 * @param {number[][]} columnNumbers - Numbers of each column, ascending
 * @returns {number[][]} Valid 3x9 Tambola ticket
 */
const arrangeTicket = columnNumbers => {
  let ticket;

  do {
    ticket = createEmptyTicket();
    columnNumbers.forEach((numbers, columnIndex) => {
      const rows = generateUniqueRandomNumbers(
        0,
        TICKET_CONFIG.ROWS - 1,
        numbers.length
      );
      rows.forEach((rowIndex, i) => {
        ticket[rowIndex][columnIndex] = numbers[i];
      });
    });
  } while (validateTicket(ticket));

  return ticket;
};

/**
 * Generates a strip: 6 tickets that use every number from 1 to 90 exactly once
 *
 * Each number called in a game is therefore on exactly one ticket of the strip.
 *
 * @param {object} [options] - Strip options
 * @param {string} [options.columns='1-10'] - Column layout: '1-10' (1-10, 11-20
 *   ... 81-90) or '1-9' (1-9, 10-19 ... 80-90)
 * @returns {number[][][]} Array of 6 valid 3x9 Tambola tickets
 * @throws {RangeError} If options.columns is not a known layout
 *
 * @example
 * const strip = generateStrip();
 * console.log(strip.length); // 6
 */
const generateStrip = (options = {}) => {
  const columnRanges = getColumnRanges(options ? options.columns : undefined);
  const decks = columnRanges.map(({ min, max }) =>
    shuffle(Array.from({ length: max - min + 1 }, (_, i) => min + i))
  );
  const counts = dealColumnCounts(decks.map(deck => deck.length));

  return counts.map(ticketCounts =>
    arrangeTicket(
      ticketCounts.map((count, columnIndex) =>
        decks[columnIndex].splice(0, count).sort((a, b) => a - b)
      )
    )
  );
};

/**
 * Finds which prizes a ticket has won, and on which call
 *
 * Calls are counted from 1. To check a claim, pass the numbers called so far.
 * To compare tickets, the lower number won first.
 *
 * @param {number[][]} ticket - 3x9 ticket array
 * @param {number[]} calledNumbers - Numbers called so far, in order
 * @returns {{earlyFive: number|null, topRow: number|null, middleRow: number|null, bottomRow: number|null, corners: number|null, fullHouse: number|null}}
 *   The call that completed each prize, or null if it is not won yet
 * @throws {TypeError} If ticket is not a ticket or calledNumbers is not a list
 *
 * @example
 * const wins = checkTicket(ticket, [5, 41, 88]);
 * if (wins.fullHouse) console.log(`Full house on call ${wins.fullHouse}`);
 */
const checkTicket = (ticket, calledNumbers) => {
  const { ROWS, COLUMNS, NUMBERS_PER_ROW } = TICKET_CONFIG;
  const rows = Array.isArray(ticket)
    ? ticket.map(row => (Array.isArray(row) ? row.filter(Boolean) : []))
    : [];

  if (
    rows.length !== ROWS ||
    rows.some(row => row.length !== NUMBERS_PER_ROW) ||
    ticket.some(row => row.length !== COLUMNS)
  ) {
    throw new TypeError(
      'ticket must be 3 rows of 9 cells with 5 numbers in each row'
    );
  }
  if (!Array.isArray(calledNumbers)) {
    throw new TypeError('calledNumbers must be a list of numbers');
  }

  // The call on which the given numbers were all marked, or null
  const completedOn = (numbers, needed = numbers.length) => {
    const calls = numbers
      .map(number => calledNumbers.indexOf(number) + 1)
      .filter(call => call > 0)
      .sort((a, b) => a - b);
    return calls.length < needed ? null : calls[needed - 1];
  };
  const [top, middle, bottom] = rows;
  const last = NUMBERS_PER_ROW - 1;

  return {
    earlyFive: completedOn(rows.flat(), NUMBERS_PER_ROW),
    topRow: completedOn(top),
    middleRow: completedOn(middle),
    bottomRow: completedOn(bottom),
    corners: completedOn([top[0], top[last], bottom[0], bottom[last]]),
    fullHouse: completedOn(rows.flat()),
  };
};

/**
 * Generates a random draw sequence for Tambola game
 *
 * Creates a shuffled array containing all numbers from 1 to 90,
 * which represents the order in which numbers will be called during the game.
 *
 * @returns {number[]} Array of 90 numbers in random order
 *
 * @example
 * const sequence = getDrawSequence();
 * console.log(sequence);
 * // Output: [37, 2, 89, 15, 73, 41, 8, 56, 23, ...]
 */
const getDrawSequence = () =>
  generateUniqueRandomNumbers(
    TICKET_CONFIG.MIN_NUMBER,
    TICKET_CONFIG.MAX_NUMBER,
    TICKET_CONFIG.MAX_NUMBER,
    false // Don't sort - keep random order
  );

/**
 * Creates a repeatable replacement for Math.random()
 *
 * The seed text is mixed into four 32-bit numbers (cyrb128), which start the
 * sfc32 generator. Both are small, public domain algorithms.
 *
 * @param {string} seed - Any text
 * @returns {() => number} Function that returns the next number from 0 to 1
 */
const createSeededRandom = seed => {
  /* eslint-disable no-bitwise */
  let a = 1779033703;
  let b = 3144134277;
  let c = 1013904242;
  let d = 2773480762;

  for (let i = 0; i < seed.length; i += 1) {
    const code = seed.charCodeAt(i);
    a = b ^ Math.imul(a ^ code, 597399067);
    b = c ^ Math.imul(b ^ code, 2869860233);
    c = d ^ Math.imul(c ^ code, 951274213);
    d = a ^ Math.imul(d ^ code, 2716044179);
  }

  const next = () => {
    const sum = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + sum) | 0;
    return (sum >>> 0) / 4294967296;
  };
  /* eslint-enable no-bitwise */

  // The first numbers of similar seeds are similar, so skip them
  for (let i = 0; i < 20; i += 1) next();
  return next;
};

/**
 * Makes tickets and draws that can be repeated: the same seed gives the same
 * results in the same order
 *
 * Anyone who knows the seed can work out the draw, so keep it private until the
 * game is over.
 *
 * @param {string|number} seed - Any text or number, such as 'diwali-2027'
 * @returns {object} generateTicket(), generateStrip() and getDrawSequence(),
 *   working from the seed
 * @throws {TypeError} If seed is not a string or a finite number
 *
 * @example
 * const game = withSeed('diwali-2027');
 * const ticket = game.generateTicket();
 * const sequence = game.getDrawSequence();
 */
const withSeed = seed => {
  if (typeof seed !== 'string' && !Number.isFinite(seed)) {
    throw new TypeError('seed must be a string or a number');
  }

  const seededRandom = createSeededRandom(String(seed));
  const useSeed =
    generate =>
    (...args) => {
      const previous = random;
      random = seededRandom;
      try {
        return generate(...args);
      } finally {
        random = previous;
      }
    };

  return {
    generateTicket: useSeed(generateTicket),
    generateStrip: useSeed(generateStrip),
    getDrawSequence: useSeed(getDrawSequence),
  };
};

// Export public API
module.exports = {
  generateTicket,
  ticketsToHtml,
  generateStrip,
  checkTicket,
  getDrawSequence,
  withSeed,
};
