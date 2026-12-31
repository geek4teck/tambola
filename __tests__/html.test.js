/**
 * Tests for the printable HTML page
 */

const tambola = require('../index.js');
const {
  generateStrips,
  generateTickets,
  parseOptions,
  validateOptions,
} = require('../bin/tambola.js');

const count = (html, text) => html.split(text).length - 1;

// The numbers in the cells, ticket by ticket, with 0 for a blank cell
const readTickets = html =>
  html
    .split('<table>')
    .slice(1)
    .map(table =>
      table
        .split('<tr>')
        .slice(1)
        .map(row =>
          [...row.matchAll(/<td[^>]*>(\d*)<\/td>/g)].map(cell =>
            Number(cell[1])
          )
        )
    );

describe('ticketsToHtml()', () => {
  test('prints exactly the tickets it was given', () => {
    const tickets = Array.from({ length: 7 }, () => tambola.generateTicket());
    expect(readTickets(tambola.ticketsToHtml(tickets))).toEqual(tickets);
  });

  test('numbers the tickets and puts 6 on a page', () => {
    const tickets = Array.from({ length: 13 }, () => tambola.generateTicket());
    const html = tambola.ticketsToHtml(tickets);

    expect(count(html, '<section class="page">')).toBe(3);
    expect(html).toContain('No. 1<');
    expect(html).toContain('No. 13<');
    expect(html).not.toContain('No. 14<');
  });

  test('keeps a strip on one page', () => {
    const strips = [tambola.generateStrip(), tambola.generateStrip()];
    const pages = tambola
      .ticketsToHtml(strips.flat())
      .split('<section class="page">')
      .slice(1);

    expect(pages.map(readTickets)).toEqual(strips);
  });

  test('shows the title on every ticket and escapes it', () => {
    const tickets = [tambola.generateTicket(), tambola.generateTicket()];
    const html = tambola.ticketsToHtml(tickets, {
      title: `Tom & "Jo's" <script>alert(1)</script>`,
    });

    expect(html).not.toContain('<script>');
    expect(
      count(
        html,
        'class="title">Tom &amp; &quot;Jo&#39;s&quot; &lt;script&gt;alert(1)&lt;/script&gt;<'
      )
    ).toBe(2);
  });

  test('uses Tambola as the title when none is given', () => {
    const tickets = [tambola.generateTicket()];
    [undefined, {}, null, { title: '' }].forEach(options => {
      const html = tambola.ticketsToHtml(tickets, options);
      expect(html).toContain('class="title">Tambola<');
    });
  });

  test('is one file that loads nothing from the internet', () => {
    const html = tambola.ticketsToHtml(tambola.generateStrip());
    expect(html).toMatch(/^<!doctype html>/);
    expect(html).not.toMatch(/https?:|src=|<link|@import|url\(/);
  });

  test.each([
    ['nothing', undefined],
    ['no tickets', []],
    ['one ticket instead of a list', tambola.generateTicket()],
    ['strips that are not flattened', [tambola.generateStrip()]],
    ['cells that are not numbers', [[['<b>'], [], []]]],
  ])('rejects %s', (_, tickets) => {
    expect(() => tambola.ticketsToHtml(tickets)).toThrow(TypeError);
  });
});

describe('CLI html format', () => {
  const options = (...args) => {
    const parsed = parseOptions(args, args[0]);
    validateOptions(parsed, args[0]);
    return parsed;
  };

  test('prints tickets and strips with a title', () => {
    const tickets = generateTickets(
      options('ticket', '-c', '2', '-f', 'html', '--title', 'Diwali Party')
    );
    const strips = generateStrips(
      options('strip', '-c', '2', '-f', 'html', '-t', 'Diwali Party')
    );

    expect(readTickets(tickets)).toHaveLength(2);
    expect(readTickets(strips)).toHaveLength(12);
    expect(count(strips, 'class="title">Diwali Party<')).toBe(12);
  });

  test('a single ticket also works', () => {
    expect(
      readTickets(generateTickets(options('ticket', '-f', 'html')))
    ).toHaveLength(1);
  });

  test('explains wrong use of the options', () => {
    expect(() => options('ticket', '-f', 'html', '--title')).toThrow(
      '--title needs a value'
    );
    expect(() => options('ticket', '--title', 'Party')).toThrow(
      '--title only applies to the html format'
    );
    expect(() => options('sequence', '-f', 'html')).toThrow(
      'Unsupported format: html'
    );
  });
});
