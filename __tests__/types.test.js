/**
 * Checks that index.d.ts lists the same functions as the package exports
 */

const fs = require('fs');
const path = require('path');
const tambola = require('../index.js');
const packageJson = require('../package.json');

test('index.d.ts declares every exported function and nothing else', () => {
  const types = fs.readFileSync(
    path.join(__dirname, '..', packageJson.types),
    'utf8'
  );
  const declared = [...types.matchAll(/^export function (\w+)/gm)];

  expect(declared.map(match => match[1]).sort()).toEqual(
    Object.keys(tambola).sort()
  );
  expect(packageJson.files).toContain(packageJson.types);
});
