const fs = require('fs');
const path = require('path');

const presetsDir = path.join(__dirname, '..', 'presets');

function dataRows(file) {
  const content = fs.readFileSync(path.join(presetsDir, file), 'utf8').trim();
  return content.split(/\r?\n/).slice(1).filter(Boolean);
}

function key(row) {
  const m = row.match(/^"([^"]+)","([^"]+)"/);
  return m ? m[1] + '|' + m[2] : row;
}

const allSet = new Set(dataRows("presets_Moon's - All-Recipes.csv").map(key));
const cafeRows = dataRows("presets_Moon's - Cafe.csv");
const notIncluded = cafeRows.filter(function (r) { return !allSet.has(key(r)); });

console.log('Cafe.csv (viejo completo):', cafeRows.length, 'recetas');
console.log('All-Recipes.csv (actual):', allSet.size, 'recetas');
console.log('No incluidas en All-Recipes:', notIncluded.length);
console.log('\nCategorías que ya no tienes en presets/:');
const removed = [
  'trending', 'energy-refreshers', 'protein-beverages', 'refreshers',
  'cold-tea', 'bottled-beverages', 'breakfast', 'lunch',
  'whole-bean', 'starbucks-via-instant', 'shopping-bag'
];
removed.forEach(function (c) { console.log('  - ' + c + '.csv'); });

if (notIncluded.length && notIncluded.length <= 30) {
  console.log('\nEjemplos no incluidas:');
  notIncluded.slice(0, 15).forEach(function (r) {
    const name = r.match(/^"[^"]+","([^"]+)"/);
    console.log('  ' + (name ? name[1] : r));
  });
  if (notIncluded.length > 15) console.log('  ... y ' + (notIncluded.length - 15) + ' más');
}
