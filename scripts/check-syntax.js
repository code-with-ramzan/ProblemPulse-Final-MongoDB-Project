const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const folders = ['server', 'scripts', 'tests', path.join('public', 'js')];
let files = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    if (entry.isFile() && entry.name.endsWith('.js')) files.push(full);
  });
}

folders.forEach((folder) => walk(path.join(root, folder)));
let failed = false;
files.forEach((file) => {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    failed = true;
    console.error(`Syntax error: ${path.relative(root, file)}`);
    console.error(result.stderr);
  }
});

if (failed) process.exit(1);
console.log(`Syntax OK: ${files.length} JavaScript files`);
