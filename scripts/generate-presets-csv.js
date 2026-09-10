const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const menuDir = path.join(root, 'menu');
const outDir = path.join(root, 'presets');

const MENU_PAGES = [
  { file: 'trending.html', label: 'Trending' },
  { file: 'energy-refreshers.html', label: 'Energy Refreshers' },
  { file: 'protein-beverages.html', label: 'Protein Beverages' },
  { file: 'hot-coffee.html', label: 'Hot Coffee' },
  { file: 'cold-coffee.html', label: 'Cold Coffee' },
  { file: 'matcha.html', label: 'Matcha' },
  { file: 'hot-tea.html', label: 'Hot Tea' },
  { file: 'cold-tea.html', label: 'Cold Tea' },
  { file: 'refreshers.html', label: 'Refreshers' },
  { file: 'frappuccino-blended-beverage.html', label: 'Frappuccino Blended Beverage' },
  { file: 'hot-chocolate-lemonade-and-more.html', label: 'Hot Chocolate Lemonade and More' },
  { file: 'bottled-beverages.html', label: 'Bottled Beverages' },
  { file: 'breakfast.html', label: 'Breakfast' },
  { file: 'bakery.html', label: 'Bakery' },
  { file: 'treats.html', label: 'Treats' },
  { file: 'lunch.html', label: 'Lunch' },
  { file: 'lite-bites.html', label: 'Lite Bites' },
  { file: 'whole-bean.html', label: 'Whole Bean' },
  { file: 'starbucks-via-instant.html', label: 'VIA Instant' },
  { file: 'shopping-bag.html', label: 'Shopping Bag' },
];

// Load products
const productsCode = fs.readFileSync(path.join(root, 'js', 'products-data.js'), 'utf8');
eval(productsCode.replace('window.MOON_PRODUCTS', 'var MOON_PRODUCTS'));

// Load config schema
const configCode = fs.readFileSync(path.join(root, 'js', 'config-schema.js'), 'utf8');
eval(configCode.replace('window.MOON_CONFIG', 'var MOON_CONFIG'));

function getIcon(product) {
  const slug = (product.categorySlug || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  const form = (product.form || 'hot').toLowerCase();
  const type = MOON_CONFIG.getType(product);

  if (product.productType === 'Food' || product.productType === 'Coffee') {
    if (slug.includes('bakery') || name.includes('cookie') || name.includes('scone')) return 'goods_6';
    if (name.includes('donut') || name.includes('doughnut')) return 'goods_123';
    if (name.includes('muffin')) return 'goods_132';
    if (name.includes('croissant') || name.includes('bun') || name.includes('roll')) return 'goods_138';
    if (name.includes('cake') || name.includes('cheesecake') || name.includes('loaf')) return 'goods_139';
    if (name.includes('sandwich') || name.includes('wrap') || name.includes('egg bite')) return 'goods_127';
    if (name.includes('pie') || name.includes('tart')) return 'goods_2';
    if (slug.includes('breakfast') || slug.includes('lunch') || slug.includes('lite-bites')) return 'goods_127';
    if (slug.includes('treats')) return 'goods_188';
    if (slug.includes('whole-bean') || slug.includes('via') || slug.includes('shopping-bag')) return 'goods_2';
    return 'goods_188';
  }

  if (slug.includes('bottled') || name.includes('bottled') || name.includes('water')) return 'goods_101';
  if (name.includes('juice') || name.includes('lemonade')) return 'goods_163';
  if (slug.includes('frappuccino') || name.includes('frappuccino') || name.includes('blended')) return 'goods_150';
  if (type === 'frappuccino') return 'goods_150';
  if (type === 'cold-brew' || form === 'iced' || form === 'cold') return 'goods_150';
  if (slug.includes('tea') || name.includes('tea') || type === 'hot-tea' || type === 'iced-tea') return 'goods_4';
  if (slug.includes('hot-chocolate') || name.includes('hot chocolate') || name.includes('steamer')) return 'goods_5';
  if (name.includes('mocha') || name.includes('chocolate')) return 'goods_5';
  if (name.includes('cappuccino') || name.includes('macchiato')) return 'goods_108';
  if (name.includes('latte') || name.includes('espresso') || slug.includes('hot-coffee') || slug.includes('cold-coffee')) return 'goods_121';
  if (slug.includes('matcha')) return 'goods_121';
  if (slug.includes('protein')) return 'goods_155';
  if (slug.includes('refresher') || type === 'refresher') return 'goods_163';
  if (name.includes('milk')) return 'goods_94';
  return 'goods_122';
}

function getValue(product) {
  const slug = (product.categorySlug || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  if (slug.includes('bottled') || name.includes('bottled')) return 40;
  return 30;
}

function escapeCsv(value) {
  return '"' + String(value ?? '').replace(/"/g, '""') + '"';
}

function displayName(name) {
  return String(name || '').replace(/Caffè/g, 'Café');
}

function findProduct(id, form) {
  const key = id + '-' + form;
  if (MOON_PRODUCTS[key]) return MOON_PRODUCTS[key];
  return Object.values(MOON_PRODUCTS).find(function (p) {
    return String(p.id) === String(id) && p.form === form;
  });
}

function extractProductsFromMenu(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const re = /product\.html\?id=(\d+)&form=([\w-]+)/g;
  const seen = new Set();
  const products = [];
  let match;

  while ((match = re.exec(html)) !== null) {
    const token = match[1] + '-' + match[2];
    if (seen.has(token)) continue;
    seen.add(token);

    const product = findProduct(match[1], match[2]);
    if (product) {
      products.push(product);
    } else {
      console.warn('Product not found in catalog: id=' + match[1] + ' form=' + match[2]);
    }
  }

  return products.sort(function (a, b) { return a.id - b.id; });
}

function productsToCsv(products) {
  const header = ['ID', 'Item Name', 'Item Type', 'Item Icon', 'Item Value', 'Item Image', 'Item Description'];
  const rows = [header.map(escapeCsv).join(',')];

  for (const product of products) {
    rows.push([
      product.id,
      displayName(product.name),
      'recipe',
      getIcon(product),
      getValue(product),
      product.imageURL || '',
      ''
    ].map(escapeCsv).join(','));
  }

  return rows.join('\n') + '\n';
}

function stamp() {
  const now = new Date();
  const pad = function (n) { return String(n).padStart(2, '0'); };
  return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) +
    '_' + pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
}

function slugFromFile(filename) {
  return filename.replace(/\.html$/, '');
}

// ── Generate one CSV per menu section ──
fs.mkdirSync(outDir, { recursive: true });
const summary = [];

for (const page of MENU_PAGES) {
  const htmlPath = path.join(menuDir, page.file);
  if (!fs.existsSync(htmlPath)) {
    console.warn('Menu page not found: ' + page.file);
    continue;
  }

  const products = extractProductsFromMenu(htmlPath);
  const slug = slugFromFile(page.file);
  const outName = "presets_Moon's - " + slug + '.csv';
  const outPath = path.join(outDir, outName);

  fs.writeFileSync(outPath, productsToCsv(products), 'utf8');
  summary.push({ label: page.label, file: outName, count: products.length });
  console.log('Created ' + outName + ' (' + products.length + ' products)');
}

// ── Also generate combined CSV ──
const allProducts = Object.values(MOON_PRODUCTS).sort(function (a, b) { return a.id - b.id; });
const combinedName = "presets_Moon's - Cafe.csv";
const combinedPath = path.join(outDir, combinedName);
fs.writeFileSync(combinedPath, productsToCsv(allProducts), 'utf8');
console.log('\nCreated combined ' + combinedName + ' (' + allProducts.length + ' products)');
console.log('\nSummary (' + summary.length + ' menu CSVs in presets/):');
summary.forEach(function (s) {
  console.log('  ' + s.label + ': ' + s.count);
});
