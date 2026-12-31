/**
 * @fileoverview Builds the ticket maker web page into the _site folder
 *
 * Usage: node site/build.js [output folder]
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PAGE_FILES = ['index.html', 'style.css', 'app.js', 'favicon.svg'];

/**
 * Joins index.js and the files it needs into one script for the browser
 *
 * @returns {string} Script that sets window.tambola
 */
const bundle = () => {
  const modules = {};
  const add = file => {
    if (modules[file] !== undefined) return;
    modules[file] = ''; // Added first, so files may need each other
    const folder = path.posix.dirname(file);
    modules[file] = fs
      .readFileSync(path.join(ROOT, file), 'utf8')
      .replace(/require\('(\.[^']+)'\)/g, (_, name) => {
        const needed = path.posix.join(folder, name);
        add(needed);
        return `load('${needed}')`;
      });
  };
  add('index.js');

  const functions = Object.entries(modules).map(
    ([file, code]) => `'${file}': (module, load) => {\n${code}\n}`
  );
  return `window.tambola = (() => {
const files = {\n${functions.join(',\n')}\n};
const loaded = {};
const load = file => {
  if (!loaded[file]) {
    loaded[file] = { exports: {} };
    files[file](loaded[file], load);
  }
  return loaded[file].exports;
};
return load('index.js');
})();
`;
};

/**
 * Writes the page to a folder
 *
 * @param {string} output - Folder to write to
 */
const build = output => {
  fs.mkdirSync(output, { recursive: true });
  PAGE_FILES.forEach(file =>
    fs.copyFileSync(path.join(__dirname, file), path.join(output, file))
  );
  fs.writeFileSync(path.join(output, 'tambola.js'), bundle());
};

if (require.main === module) {
  const output = path.resolve(process.argv[2] || path.join(ROOT, '_site'));
  build(output);
  console.log(`Built the web page in ${output}`);
}

module.exports = { build };
