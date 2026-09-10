const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const csvPath = path.join(root, 'presets', "presets_Moon's - All-Recipes.csv");

const productsCode = fs.readFileSync(path.join(root, 'js', 'products-data.js'), 'utf8');
eval(productsCode.replace('window.MOON_PRODUCTS', 'var MOON_PRODUCTS'));

const configCode = fs.readFileSync(path.join(root, 'js', 'config-schema.js'), 'utf8');
eval(configCode.replace('window.MOON_CONFIG', 'var MOON_CONFIG'));

const ALIASES = {
  'Café Americano': 'Caffè Americano',
  'Iced Coffee Americano': 'Iced Caffè Americano',
  'Café Latte': 'Caffè Latte',
  'Iced Coffee Latte': 'Iced Caffè Latte',
  'Café Mocha': 'Caffè Mocha',
  'Iced Coffee Mocha': 'Iced Caffè Mocha',
  'Café Misto': 'Caffè Misto',
  'Full Bagel': 'Everything Bagel',
  "Moon's® Flat White": 'Flat White',
  "Moon's® Iced Flat White": 'Iced Flat White',
  "Moon's® Cold Milk": 'Cold Milk',
  "Moon's® Mocha Cookie Crumble Frappuccino Blended Beverage": 'Mocha Cookie Crumble Frappuccino® Blended Beverage',
  'Chocolate Caliente': 'Hot Chocolate',
  'Limonada': 'Lemonade',
  'Cookies con chips de Chocolate': 'Chocolate Chip Cookie',
  'Sandwich de jamon y queso': 'Crispy Grilled Cheese on Sourdough',
  'Brownie con nueces': 'Double Chocolate Brownie',
  'Té frío de Durazno': 'Iced Peach Green Tea',
  'Té negro': 'Earl Grey Tea',
  'Té verde': "Emperor's Clouds & Mist® Tea",
  'Té de Manzanilla': 'Chamomile Mint Blossom Tea',
  'Agua Mineral': 'DASANI® Water',
  'E-Cola': 'Poppi® Shirley Temple Soda',
};

const ICON_FALLBACK = {
  goods_121: ['hot-espresso', 'Grande'],
  goods_122: ['hot-espresso', 'Grande'],
  goods_150: ['iced-espresso', 'Grande'],
  goods_108: ['hot-espresso', 'Grande'],
  goods_5: ['hot-chocolate', 'Grande'],
  goods_4: ['hot-tea', 'Grande'],
  goods_163: ['refresher', 'Grande'],
  goods_6: ['food', 'One Piece'],
  goods_188: ['food', 'One Piece'],
  goods_127: ['food', 'One Piece'],
  goods_123: ['food', 'One Piece'],
  goods_124: ['food', 'One Piece'],
  goods_125: ['food', 'One Piece'],
  goods_126: ['food', 'One Piece'],
  goods_132: ['food', 'One Piece'],
  goods_133: ['food', 'One Piece'],
  goods_138: ['food', 'One Piece'],
  goods_139: ['food', 'One Piece'],
  goods_2: ['food', 'One Piece'],
  goods_101: ['food', 'One Piece'],
  goods_60: ['food', 'One Piece'],
  goods_155: ['frappuccino', 'Grande'],
  goods_134: ['food', 'One Piece'],
  goods_173: ['food', 'One Piece'],
  coffee_to_go: ['hot-espresso', 'Grande'],
};

const BASE = {
  'hot-espresso': 4.45, 'iced-espresso': 5.25, 'cold-brew': 4.95,
  'frappuccino': 5.45, 'hot-tea': 3.45, 'iced-tea': 3.95,
  'refresher': 3.95, 'hot-chocolate': 4.25, 'matcha': 4.95,
  'protein': 6.45, 'food': 4.95, 'generic-hot': 4.45, 'generic-iced': 4.95,
};
const SIZE_EXTRA = { Grande: 0.50, 'One Piece': 0, Tall: 0 };

function parseCsvLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (c === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur);
  return result;
}

function escapeCsv(value) {
  return '"' + String(value ?? '').replace(/"/g, '""') + '"';
}

function norm(s) {
  return String(s || '')
    .replace(/Caffè/g, 'Café')
    .replace(/Moon's®\s*/gi, '')
    .replace(/®/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function findProduct(name) {
  const alias = ALIASES[name] || name;
  const target = norm(alias);
  const all = Object.values(MOON_PRODUCTS);
  let match = all.find(function (p) { return norm(p.name) === target; });
  if (match) return match;
  return all.find(function (p) {
    const pn = norm(p.name);
    return pn.includes(target) || target.includes(pn);
  }) || null;
}

function priceFromProduct(product) {
  const defaults = MOON_CONFIG.getDefaults(product);
  const size = product.defaultSize || 'Grande';
  return MOON_CONFIG.getPrice(product, size, defaults);
}

function priceFromIcon(icon) {
  const cfg = ICON_FALLBACK[icon] || ['food', 'One Piece'];
  const type = cfg[0];
  const size = cfg[1];
  return Math.round((BASE[type] + (SIZE_EXTRA[size] || 0)) * 100) / 100;
}

const lines = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
const out = [lines[0]];
const unmatched = [];

for (let i = 1; i < lines.length; i++) {
  const cols = parseCsvLine(lines[i]);
  if (cols.length < 7) continue;

  const name = cols[1];
  const icon = cols[3];
  const product = findProduct(name);
  const price = product ? priceFromProduct(product) : priceFromIcon(icon);
  if (!product) unmatched.push(name);

  cols[4] = price.toFixed(2);
  out.push(cols.map(escapeCsv).join(','));
}

fs.writeFileSync(csvPath, out.join('\n') + '\n', 'utf8');
console.log('Updated', out.length - 1, 'prices. Fallback:', unmatched.length);
