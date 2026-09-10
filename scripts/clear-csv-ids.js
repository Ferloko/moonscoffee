const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'presets', "presets_Moon's - All-Recipes.csv");
const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);
const header = lines[0];
const out = [header];

for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line || line === header) continue;
  out.push(line.replace(/^"[^"]*"(?=,)/, '""'));
}

fs.writeFileSync(file, out.join('\n') + '\n', 'utf8');
console.log('Cleared IDs on ' + (out.length - 1) + ' rows');
