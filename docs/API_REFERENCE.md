# Tambola API Reference

## Overview

The Tambola package provides a robust API for generating standard Tambola/Housie tickets and draw sequences. This document covers all available functions, parameters, return values, and usage examples.

## Table of Contents

- [Installation](#installation)
- [Basic Usage](#basic-usage)
- [API Functions](#api-functions)
  - [generateTicket()](#generateticket)
  - [ticketsToHtml()](#ticketstohtml)
  - [generateStrip()](#generatestrip)
  - [checkTicket()](#checkticket)
  - [getDrawSequence()](#getdrawsequence)
  - [withSeed()](#withseed)
- [Data Structures](#data-structures)
- [Error Handling](#error-handling)
- [Performance Considerations](#performance-considerations)
- [Examples](#examples)

## Installation

```bash
npm install tambola
```

## Basic Usage

### CommonJS

```javascript
const tambola = require('tambola');

const ticket = tambola.generateTicket();
const sequence = tambola.getDrawSequence();
```

### ES Modules

```javascript
import tambola from 'tambola';

const ticket = tambola.generateTicket();
const sequence = tambola.getDrawSequence();
```

### TypeScript

The types are part of the package, so there is nothing else to install.

```typescript
import { generateTicket, type Ticket } from 'tambola';

const ticket: Ticket = generateTicket({ columns: '1-9' });
```

## API Functions

### generateTicket()

Generates a valid Tambola ticket.

**Signature:** `generateTicket(options?: { columns?: '1-10' | '1-9' }): Array<Array<number>>`

**Parameters:**

- `options.columns` (optional): the column layout, `'1-10'` (default) or `'1-9'`

**Throws:** `RangeError` if `options.columns` is any other value

**Returns:** A 3×9 array representing a Tambola ticket

**Description:**

- Creates a ticket with exactly 15 numbers (5 per row)
- Ensures each column contains 1-3 numbers in the correct range
- Maintains ascending order within each column

**Example:**

```javascript
const ticket = tambola.generateTicket();
console.log(ticket);
// Output:
// [
//   [ 2, 0, 22, 0, 0, 56, 0, 71, 81 ],
//   [ 0, 13, 0, 34, 45, 0, 65, 0, 88 ],
//   [ 7, 19, 0, 39, 0, 59, 67, 0, 0 ]
// ]
```

**Ticket Structure:**

- **Rows:** 3 rows, each containing exactly 5 numbers and 4 blanks (0)
- **Columns:** 9 columns. Their ranges depend on `options.columns`:

| Column | `'1-10'` (default) | `'1-9'` |
| ------ | ------------------ | ------- |
| 1      | 1-10               | 1-9     |
| 2      | 11-20              | 10-19   |
| 3      | 21-30              | 20-29   |
| 4      | 31-40              | 30-39   |
| 5      | 41-50              | 40-49   |
| 6      | 51-60              | 50-59   |
| 7      | 61-70              | 60-69   |
| 8      | 71-80              | 70-79   |
| 9      | 81-90              | 80-90   |

```javascript
const ticket = tambola.generateTicket({ columns: '1-9' });
```

### ticketsToHtml()

Turns tickets into one HTML page that is ready to print.

**Signature:** `ticketsToHtml(tickets: Array<Array<Array<number>>>, options?: { title?: string }): string`

**Parameters:**

- `tickets`: a list of tickets. For several strips, pass `strips.flat()`
- `options.title` (optional): the text printed on every ticket, `'Tambola'` by default

**Returns:** A complete HTML document. It needs no other files and no internet connection

**Throws:** `TypeError` if `tickets` is not a list with at least one ticket

**Description:**

- 6 tickets on each sheet of A4 or US Letter paper, with lines to cut along
- Every ticket has the title and a number, starting at 1
- The title is escaped, so it is safe to use text typed by a user

**Example:**

```javascript
const fs = require('fs');

const strips = [tambola.generateStrip(), tambola.generateStrip()];
const html = tambola.ticketsToHtml(strips.flat(), { title: 'Diwali Party' });
fs.writeFileSync('tickets.html', html); // 12 tickets on 2 sheets
```

### generateStrip()

Generates a strip: 6 tickets that use every number from 1 to 90 exactly once.

**Signature:** `generateStrip(options?: { columns?: '1-10' | '1-9' }): Array<Array<Array<number>>>`

**Parameters:**

- `options.columns` (optional): the column layout, `'1-10'` (default) or `'1-9'`

**Returns:** An array of 6 tickets, each a 3×9 array like the one from `generateTicket()`

**Throws:** `RangeError` if `options.columns` is any other value

**Description:**

- Every number called in a game is on exactly one ticket of the strip
- Every ticket follows the same rules as a single ticket
- No position in the strip is favoured: each number is equally likely to be on any of the 6 tickets

**Example:**

```javascript
const strip = tambola.generateStrip();
console.log(strip.length); // 6
console.log(strip.flat(2).filter(number => number !== 0).length); // 90
```

### checkTicket()

Finds which prizes a ticket has won, and on which call.

**Signature:** `checkTicket(ticket: Array<Array<number>>, calledNumbers: Array<number>): object`

**Parameters:**

- `ticket`: a ticket from `generateTicket()` or `generateStrip()`
- `calledNumbers`: the numbers called so far, in the order they were called

**Returns:** An object with the call that completed each prize, counted from 1, or `null` if it is not won yet:

| Property    | Prize                                                 |
| ----------- | ----------------------------------------------------- |
| `earlyFive` | Any 5 numbers of the ticket                           |
| `topRow`    | All 5 numbers of the top row                          |
| `middleRow` | All 5 numbers of the middle row                       |
| `bottomRow` | All 5 numbers of the bottom row                       |
| `corners`   | The first and last numbers of the top and bottom rows |
| `fullHouse` | All 15 numbers                                        |

**Throws:** `TypeError` if `ticket` is not a ticket or `calledNumbers` is not a list

**Example:** find the ticket that wins the full house

```javascript
const strip = tambola.generateStrip();
const called = tambola.getDrawSequence();

const calls = strip.map(
  ticket => tambola.checkTicket(ticket, called).fullHouse
);
const winner = calls.indexOf(Math.min(...calls));
console.log(`Ticket ${winner + 1} wins on call ${calls[winner]}`);
```

### getDrawSequence()

Generates a random sequence of numbers from 1 to 90 for simulating game draws.

**Signature:** `getDrawSequence(): Array<number>`

**Returns:** An array of 90 unique numbers in random order

**Description:**

- Creates a shuffled sequence of all numbers 1-90
- No duplicates or missing numbers
- Useful for simulating the number calling process in Tambola games

**Example:**

```javascript
const sequence = tambola.getDrawSequence();
console.log(sequence);
// Output: [ 37, 2, 89, 15, 73, 41, 8, 56, 23, ... ]
console.log(sequence.length); // 90
```

### withSeed()

Makes tickets and draws that can be repeated.

**Signature:** `withSeed(seed: string | number): { generateTicket, generateStrip, getDrawSequence }`

**Parameters:**

- `seed`: any text or finite number. `42` and `'42'` are the same seed

**Returns:** An object with the same functions as the package. The same seed, with the same calls in the same order, always gives the same results

**Throws:** `TypeError` if `seed` is anything else

**Description:**

- Each call to `withSeed()` starts again from the beginning
- Anyone who knows the seed can work out the results, so keep it private until the game is over
- The functions that do not use a seed stay random

**Example:**

```javascript
const game = tambola.withSeed('diwali-2027');
const first = game.generateTicket();
const second = game.generateTicket(); // another ticket

const again = tambola.withSeed('diwali-2027').generateTicket(); // same as first
```

## Data Structures

### Ticket Format

Tickets are represented as 2D arrays where:

- `0` represents empty cells
- Numbers 1-90 represent filled cells
- Each row has exactly 5 numbers and 4 zeros
- Numbers are in ascending order within each column

```javascript
// Example ticket structure
[
  [2, 0, 22, 0, 0, 56, 0, 71, 81], // Row 1: 5 numbers
  [0, 13, 0, 34, 45, 0, 65, 0, 88], // Row 2: 5 numbers
  [7, 19, 0, 39, 0, 59, 67, 0, 0], // Row 3: 5 numbers
];
```

### Draw Sequence Format

Draw sequences are 1D arrays containing all numbers 1-90 in random order:

```javascript
// Example sequence
[ 37, 2, 89, 15, 73, 41, 8, 56, 23, 90, ... ]
```

## Error Handling

### Exceptions

- `withSeed()` throws a `TypeError` if the seed is not a string or a finite number
- `generateTicket()` and `generateStrip()` throw a `RangeError` if `options.columns` is not `'1-10'` or `'1-9'`
- `ticketsToHtml()` throws a `TypeError` if it does not get a list of tickets
- `getDrawSequence()` takes no input and does not throw
- `checkTicket()` throws a `TypeError` if it does not get a ticket and a list

### Validation

- All generated tickets have 5 numbers per row and 1-3 per column
- All sequences contain exactly 90 unique numbers
- Numbers are always within valid ranges

## Performance Considerations

### Ticket Generation

- **Time Complexity:** O(1) average case
- **Space Complexity:** O(1) - fixed 3×9 array
- **Performance:** ~1000 tickets/second on modern hardware

### Draw Sequence Generation

- **Time Complexity:** O(n) where n=90
- **Space Complexity:** O(n) where n=90
- **Performance:** ~10,000 sequences/second on modern hardware

### Memory Usage

- **Ticket:** ~216 bytes per ticket
- **Sequence:** ~720 bytes per sequence
- **No memory leaks** during extended use

## Examples

### Basic Ticket Generation

```javascript
const tambola = require('tambola');

// Generate a single ticket
const ticket = tambola.generateTicket();
console.log('Generated ticket:', ticket);

// Generate multiple tickets
const tickets = [];
for (let i = 0; i < 5; i++) {
  tickets.push(tambola.generateTicket());
}
```

### Game Simulation

```javascript
const tambola = require('tambola');

// Generate ticket and draw sequence
const ticket = tambola.generateTicket();
const drawSequence = tambola.getDrawSequence();

// Simulate game progress
let markedNumbers = 0;
for (let i = 0; i < 20; i++) {
  const calledNumber = drawSequence[i];

  // Check if number is on ticket
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 9; col++) {
      if (ticket[row][col] === calledNumber) {
        markedNumbers++;
        console.log(`Marked ${calledNumber} at position [${row}][${col}]`);
      }
    }
  }
}

console.log(`Marked ${markedNumbers} numbers so far`);
```

### Ticket Validation

```javascript
const tambola = require('tambola');

function validateTicket(ticket) {
  // Check structure
  if (!Array.isArray(ticket) || ticket.length !== 3) {
    return false;
  }

  // Check each row
  for (let row = 0; row < 3; row++) {
    if (!Array.isArray(ticket[row]) || ticket[row].length !== 9) {
      return false;
    }

    const numbersInRow = ticket[row].filter(cell => cell !== 0);
    if (numbersInRow.length !== 5) {
      return false;
    }
  }

  return true;
}

const ticket = tambola.generateTicket();
console.log('Ticket is valid:', validateTicket(ticket));
```

### Batch Processing

```javascript
const tambola = require('tambola');

// Generate tickets for a large event
const eventTickets = [];
const numberOfPlayers = 1000;

console.time('Ticket Generation');
for (let i = 0; i < numberOfPlayers; i++) {
  eventTickets.push(tambola.generateTicket());
}
console.timeEnd('Ticket Generation');

console.log(`Generated ${eventTickets.length} tickets`);
```

## Advanced Usage

### Custom Ticket Analysis

```javascript
const tambola = require('tambola');

function analyzeTicket(ticket) {
  const analysis = {
    numbersByColumn: {},
    numbersByRow: {},
    totalNumbers: 0,
  };

  // Analyze by column
  for (let col = 0; col < 9; col++) {
    const numbers = ticket.map(row => row[col]).filter(num => num !== 0);
    analysis.numbersByColumn[col] = numbers;
  }

  // Analyze by row
  for (let row = 0; row < 3; row++) {
    const numbers = ticket[row].filter(num => num !== 0);
    analysis.numbersByRow[row] = numbers;
    analysis.totalNumbers += numbers.length;
  }

  return analysis;
}

const ticket = tambola.generateTicket();
const analysis = analyzeTicket(ticket);
console.log('Ticket analysis:', analysis);
```

### Performance Testing

```javascript
const tambola = require('tambola');

function performanceTest() {
  const iterations = 10000;

  // Test ticket generation
  console.time('Ticket Generation');
  for (let i = 0; i < iterations; i++) {
    tambola.generateTicket();
  }
  console.timeEnd('Ticket Generation');

  // Test sequence generation
  console.time('Sequence Generation');
  for (let i = 0; i < iterations; i++) {
    tambola.getDrawSequence();
  }
  console.timeEnd('Sequence Generation');
}

performanceTest();
```

---

**Next Steps:**

- [CLI Usage Guide](CLI_GUIDE.md)
- [Game Rules](GAME_RULES.md)
- [Testing Guide](TESTING_GUIDE.md)
- [Contributing Guidelines](CONTRIBUTING.md)
