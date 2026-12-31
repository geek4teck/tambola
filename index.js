/**
 * @fileoverview Tambola/Housie Ticket Generator
 * 
 * This module provides functionality to generate standard Tambola tickets
 * and draw sequences.
 * 
 * @author Vishal Goyal
 * @version 4.2.0
 * @license MIT
 */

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
  return Math.floor(Math.random() * (maxFloored - minCeiled + 1)) + minCeiled;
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
 * Validates if a ticket follows Tambola rules
 * 
 * @param {number[][]} ticket - 3x9 ticket array
 * @returns {boolean} True if ticket needs regeneration, false if valid
 * 
 * @example
 * const ticket = [[1, 0, 21, 0, 0, 51, 0, 71, 81], ...];
 * const needsRegeneration = validateTicket(ticket);
 */
const validateTicket = (ticket) => {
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
const createEmptyTicket = () => {
  return Array.from({ length: TICKET_CONFIG.ROWS }, () => 
    Array(TICKET_CONFIG.COLUMNS).fill(0)
  );
};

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
 * @param {Object} [options] - Ticket options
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
const getDrawSequence = () => {
  return generateUniqueRandomNumbers(
    TICKET_CONFIG.MIN_NUMBER,
    TICKET_CONFIG.MAX_NUMBER,
    TICKET_CONFIG.MAX_NUMBER,
    false // Don't sort - keep random order
  );
};

// Export public API
module.exports = {
  generateTicket,
  getDrawSequence,
};

