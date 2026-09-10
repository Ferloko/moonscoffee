const fs = require('fs');
const path = require('path');

const presetsDir = path.join(__dirname, '..', 'presets');
const EXCLUDE = new Set(["presets_Moon's - Cafe.csv", "presets_Moon's - All-Recipes.csv"]);
const OUT_NAME = "presets_Moon's - All-Recipes.csv";

const files = fs.readdirSync(presetsDir)
  .filter(function (f) { return f.endsWith('.csv') && !EXCLUDE.has(f); })
  .sort();

const header = '"ID","Item Name","Item Type","Item Icon","Item Value","Item Image","Item Description"';
const seen = new Set();
const rows = [];

for (const file of files) {
  const content = fs.readFileSync(path.join(presetsDir, file), 'utf8').trim();
  const lines = content.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const key = line;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(line);
  }
}

rows.sort(function (a, b) {
  const idA = parseInt(a.match(/^"(\d+)"/)[1], 10);
  const idB = parseInt(b.match(/^"(\d+)"/)[1], 10);
  if (idA !== idB) return idA - idB;
  return a.localeCompare(b);
});

const out = [header].concat(rows).join('\n') + '\n';
const outPath = path.join(presetsDir, OUT_NAME);
fs.writeFileSync(outPath, out, 'utf8');

console.log('Merged ' + rows.length + ' recipes from ' + files.length + ' category CSVs');
console.log('Sources:');
files.forEach(function (f) { console.log('  ' + f); });
console.log('Created ' + OUT_NAME);
