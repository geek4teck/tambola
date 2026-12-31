/**
 * @fileoverview Turns tickets into one HTML page that is ready to print
 */

const TICKETS_PER_PAGE = 6;
const ROWS = 3;
const COLUMNS = 9;
const DEFAULT_TITLE = 'Tambola';

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// 6 tickets are 258 mm high, so they fit on both A4 and US Letter
const STYLES = `
    @page { margin: 10mm; }
    * { box-sizing: border-box; margin: 0; }
    body { font-family: Arial, Helvetica, sans-serif; color: #14263d; }
    .toolbar { padding: 16px; text-align: center; background: #eef3f9; }
    .toolbar button { font: inherit; padding: 8px 24px; margin-right: 12px; }
    .page { width: 190mm; margin: 0 auto; }
    .ticket { height: 43mm; padding: 2mm 0; border-bottom: 1px dashed #8a97a8; }
    .ticket:last-child { border-bottom: 0; }
    .label { display: flex; justify-content: space-between; height: 6mm; font-size: 11pt; line-height: 6mm; }
    .title { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: bold; }
    .number { flex: none; padding-left: 4mm; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    td { height: 10.8mm; padding: 0; border: 1.5px solid #1f3a5f; text-align: center; font-size: 18pt; font-weight: bold; line-height: 1; }
    td.blank { background: #dbe6f2; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @media screen { .page { margin: 24px auto; } }
    @media print { .toolbar { display: none; } .page + .page { break-before: page; } }`;

const escapeHtml = text =>
  String(text).replace(/[&<>"']/g, character => HTML_ESCAPES[character]);

const isTicket = ticket =>
  Array.isArray(ticket) &&
  ticket.length === ROWS &&
  ticket.every(
    row =>
      Array.isArray(row) &&
      row.length === COLUMNS &&
      row.every(Number.isInteger)
  );

const renderCell = cell =>
  cell === 0 ? '<td class="blank"></td>' : `<td>${cell}</td>`;

const renderTicket = (ticket, number, title) => `
    <article class="ticket">
      <div class="label"><span class="title">${title}</span><span class="number">No. ${number}</span></div>
      <table>
${ticket.map(row => `        <tr>${row.map(renderCell).join('')}</tr>`).join('\n')}
      </table>
    </article>`;

/**
 * Turns tickets into one HTML page that is ready to print
 *
 * The page has 6 tickets on each sheet of A4 or US Letter paper, with lines to
 * cut along. It needs no other files and no internet connection.
 *
 * @param {number[][][]} tickets - Tickets to print. Use strips.flat() for strips
 * @param {object} [options] - Page options
 * @param {string} [options.title='Tambola'] - Text printed on every ticket
 * @returns {string} Complete HTML document
 * @throws {TypeError} If tickets is not a list with at least one ticket
 *
 * @example
 * const html = ticketsToHtml(generateStrip(), { title: 'Diwali Party' });
 */
const ticketsToHtml = (tickets, options = {}) => {
  if (
    !Array.isArray(tickets) ||
    tickets.length === 0 ||
    !tickets.every(isTicket)
  ) {
    throw new TypeError('tickets must be a list with at least one ticket');
  }

  const title = escapeHtml((options && options.title) || DEFAULT_TITLE);
  const pages = [];
  for (let start = 0; start < tickets.length; start += TICKETS_PER_PAGE) {
    const onPage = tickets
      .slice(start, start + TICKETS_PER_PAGE)
      .map((ticket, i) => renderTicket(ticket, start + i + 1, title));
    pages.push(`  <section class="page">${onPage.join('')}\n  </section>`);
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>${STYLES}
  </style>
</head>
<body>
  <div class="toolbar"><button type="button" onclick="window.print()">Print</button>Tickets: ${tickets.length}, pages: ${pages.length}</div>
${pages.join('\n')}
</body>
</html>
`;
};

module.exports = { ticketsToHtml };
