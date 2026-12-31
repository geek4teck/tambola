/**
 * Tests for the build of the ticket maker web page
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { build } = require('../site/build.js');
const tambola = require('../index.js');

describe('Web page build', () => {
  let output;

  beforeAll(() => {
    output = fs.mkdtempSync(path.join(os.tmpdir(), 'tambola-site-'));
    build(output);
  });

  afterAll(() => {
    fs.rmSync(output, { recursive: true });
  });

  test('has every file that the page loads', () => {
    const html = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
    const local = [...html.matchAll(/(?:src|href)="([^":]+)"/g)].map(
      match => match[1]
    );

    expect(local).toEqual(
      expect.arrayContaining(['tambola.js', 'app.js', 'style.css'])
    );
    local.forEach(file =>
      expect(fs.existsSync(path.join(output, file))).toBe(true)
    );
  });

  test('the browser script works without Node.js', () => {
    const window = {};
    const code = fs.readFileSync(path.join(output, 'tambola.js'), 'utf8');
    vm.runInNewContext(code, { window });

    expect(Object.keys(window.tambola)).toEqual(Object.keys(tambola));
    const strip = window.tambola.generateStrip({ columns: '1-9' });
    expect(new Set(strip.flat(2)).size).toBe(91); // 1 to 90, and 0 for blanks
    expect(window.tambola.ticketsToHtml(strip)).toContain('No. 6<');
  });
});
