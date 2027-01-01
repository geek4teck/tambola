# tambola

[![npm version](https://img.shields.io/npm/v/tambola.svg)](https://www.npmjs.com/package/tambola)
[![Build status](https://img.shields.io/github/actions/workflow/status/geek4teck/tambola/ci.yml?branch=master)](https://github.com/geek4teck/tambola/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/tambola.svg)](https://www.npmjs.com/package/tambola)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/geek4teck/tambola/blob/master/LICENSE)

Generate Tambola tickets and draw sequences in Node.js or from the command line.
Tambola is also called Housie, or 90-ball bingo.

**Just need tickets?** Make and print them in your browser with the
[free ticket maker](https://geek4teck.github.io/tambola/).

![A Tambola ticket with 3 rows, 9 columns and 15 numbers](https://raw.githubusercontent.com/geek4teck/tambola/master/docs/images/ticket.png)

- Every ticket has 15 numbers, 5 in each row and 1 to 3 in each column
- Strips of 6 tickets that use every number from 1 to 90 exactly once
- Finds the winning call for early five, rows, corners and full house
- Two column layouts: 1-10, 11-20 ... 81-90 or 1-9, 10-19 ... 80-90
- Command line output as a table, JSON, CSV or a page to print
- TypeScript types included
- Repeatable tickets and draws from a seed
- No dependencies

## Install

```bash
npm install tambola
```

Needs Node.js 16 or newer.

## Use it in code

```javascript
const tambola = require('tambola');

const ticket = tambola.generateTicket();
// [
//   [2, 0, 22, 0, 0, 56, 0, 71, 81],
//   [0, 13, 0, 34, 45, 0, 65, 0, 88],
//   [7, 19, 0, 39, 0, 59, 67, 0, 0]
// ]

const sequence = tambola.getDrawSequence();
// [37, 2, 89, 15, 73, ...] all the numbers from 1 to 90, shuffled
```

A `0` in a ticket is a blank square.

### Choose the column layout

Tambola has no single official ticket layout. Pick the one your players expect:

| `columns`          | Column 1 | Column 2 | ... | Column 9 |
| ------------------ | -------- | -------- | --- | -------- |
| `'1-10'` (default) | 1-10     | 11-20    | ... | 81-90    |
| `'1-9'`            | 1-9      | 10-19    | ... | 80-90    |

```javascript
const ticket = tambola.generateTicket({ columns: '1-9' });
```

`'1-9'` is the usual layout for 90-ball bingo tickets.

### Generate a strip

A strip is 6 tickets that use every number from 1 to 90 exactly once. Whatever
number is called, it is on exactly one ticket of the strip.

```javascript
const strip = tambola.generateStrip(); // an array of 6 tickets
```

It takes the same `columns` option.

### Check a ticket for wins

```javascript
const called = [2, 22, 90, 56, 71, 81]; // the numbers called so far

const wins = tambola.checkTicket(ticket, called);
// {
//   earlyFive: 6, topRow: 6, middleRow: null,
//   bottomRow: null, corners: null, fullHouse: null
// }
```

Each value is the call that completed the prize, or `null` if it is not won yet.
Here the top row was completed on call 6. To see who won first, compare the
values of the tickets.

## Use it from the command line

Unknown options and nonnumeric counts produce warnings on stderr. The command
continues with the other options, so you can still pipe JSON or CSV to another program.

```bash
npx tambola ticket                         # one ticket as a table
npx tambola ticket -c 5 -f json            # five tickets as JSON
npx tambola ticket --columns 1-9           # 1-9, 10-19 ... 80-90 columns
npx tambola ticket -c 50 -f csv -o my.csv  # save 50 tickets to a file
npx tambola strip                          # 6 tickets that use 1-90 once
npx tambola sequence                       # one draw sequence
```

One command makes up to 100 tickets or 100 strips. Use the library if you need more.

## Print tickets

```bash
npx tambola strip -c 10 -f html -t "Diwali Party" -o tickets.html
```

Open `tickets.html` in a browser and print it, or save it as a PDF. There are 6
tickets on each sheet of A4 or US Letter paper, so a strip stays on one sheet.

In code, `ticketsToHtml()` returns the same page as a string:

```javascript
const html = tambola.ticketsToHtml(tambola.generateStrip(), {
  title: 'Diwali Party',
});
```

## Good to know

- Tickets from `generateTicket()` are independent of each other. For 6 tickets
  that share no numbers, use `generateStrip()`.
- Numbers come from `Math.random()`. That is fine for parties and fundraisers,
  but not for regulated gambling.

## Repeat the same tickets

With a seed you get the same tickets and draw again, for example to reprint a
lost sheet:

```javascript
const game = tambola.withSeed('diwali-2027');

const strip = game.generateStrip();
const sequence = game.getDrawSequence();
```

```bash
npx tambola strip -c 10 --seed diwali-2027
```

Anyone who knows the seed can work out the tickets and the draw, so keep it
private until the game is over.

## Documentation

- [API reference](https://github.com/geek4teck/tambola/blob/master/docs/API_REFERENCE.md)
- [Command line guide](https://github.com/geek4teck/tambola/blob/master/docs/CLI_GUIDE.md)
- [How to play](https://github.com/geek4teck/tambola/blob/master/docs/GAME_RULES.md)
- [Changelog](https://github.com/geek4teck/tambola/blob/master/CHANGELOG.md)

## Contributing

Bug reports, ideas and pull requests are welcome. Start with the
[contributing guide](https://github.com/geek4teck/tambola/blob/master/docs/CONTRIBUTING.md)
or [open an issue](https://github.com/geek4teck/tambola/issues). To report a
security problem, see the
[security policy](https://github.com/geek4teck/tambola/blob/master/SECURITY.md).

## License

[MIT](https://github.com/geek4teck/tambola/blob/master/LICENSE) © Vishal Goyal
