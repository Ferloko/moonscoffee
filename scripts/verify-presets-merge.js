const fs = require('fs');
const path = require('path');

const presetsDir = path.join(__dirname, '..', 'presets');
const EXCLUDE = new Set(["presets_Moon's - Cafe.csv", "presets_Moon's - All-Recipes.csv"]);

function dataRows(file) {
  const content = fs.readFileSync(path.join(presetsDir, file), 'utf8').trim();
  return content.split(/\r?\n/).slice(1).filter(Boolean);
}

const categoryFiles = fs.readdirSync(presetsDir)
  .filter(function (f) { return f.endsWith('.csv') && !EXCLUDE.has(f); })
  .sort();

const allRecipesRows = new Set(dataRows("presets_Moon's - All-Recipes.csv"));
const missing = [];
const byFile = {};

for (const file of categoryFiles) {
  const rows = dataRows(file);
  byFile[file] = rows.length;
  for (const row of rows) {
    if (!allRecipesRows.has(row)) {
      missing.push({ file: file, row: row });
    }
  }
}

const allCategoryRows = [];
for (const file of categoryFiles) {
  allCategoryRows.push.apply(allCategoryRows, dataRows(file));
}

const extra = [];
for (const row of allRecipesRows) {
  if (!allCategoryRows.includes(row)) extra.push(row);
}

console.log('=== Verificación All-Recipes.csv ===\n');
console.log('Archivos de categoría:', categoryFiles.length);
categoryFiles.forEach(function (f) {
  console.log('  ' + f + ': ' + byFile[f] + ' recetas');
});
console.log('\nTotal en categorías:', allCategoryRows.length);
console.log('Total en All-Recipes:', allRecipesRows.size);
console.log('Faltantes en All-Recipes:', missing.length);
console.log('Sobrantes en All-Recipes (no en categorías):', extra.length);

if (missing.length) {
  console.log('\n--- FALTANTES ---');
  missing.forEach(function (m) {
    console.log('[' + m.file + '] ' + m.row);
  });
}

if (extra.length) {
  console.log('\n--- SOBRANTES ---');
  extra.forEach(function (r) { console.log(r); });
}

// Duplicados entre categorías
const counts = {};
allCategoryRows.forEach(function (r) {
  counts[r] = (counts[r] || 0) + 1;
});
const dups = Object.keys(counts).filter(function (k) { return counts[k] > 1; });
if (dups.length) {
  console.log('\nDuplicados entre categorías (contados una vez en All-Recipes):', dups.length);
  dups.forEach(function (d) {
    const name = d.match(/^"[^"]+","([^"]+)"/);
    console.log('  ' + (name ? name[1] : d));
  });
}
