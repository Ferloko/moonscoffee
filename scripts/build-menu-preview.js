const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const presetsDir = path.join(root, 'presets');
const outRoot = path.join(root, 'menu-preview');
const outMenu = path.join(outRoot, 'menu');

const EXCLUDE = new Set(["presets_Moon's - Cafe.csv", "presets_Moon's - All-Recipes.csv"]);

const META = {
  'hot-coffee': {
    label: 'Hot Coffee',
    section: 'drinks',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorpstage/CaffeLatte?wid=200',
  },
  'cold-coffee': {
    label: 'Cold Coffee',
    section: 'drinks',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorpstage/VanillaSweetCreamColdBrew?wid=200',
  },
  'matcha': {
    label: 'Matcha',
    section: 'drinks',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorp/IcedMatchaTeaLatte?wid=200',
  },
  'hot-tea': {
    label: 'Hot Tea',
    section: 'drinks',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorpstage/HoneyCitrusMintTea?wid=200',
  },
  'frappuccino-blended-beverage': {
    label: 'Frappuccino® Blended Beverage',
    section: 'drinks',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorp/CaramelRibbonCrunchCremeFrappuccino?wid=200',
  },
  'hot-chocolate-lemonade-and-more': {
    label: 'Hot Chocolate, Lemonade & More',
    section: 'drinks',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorpstage/HotChocolate?wid=200',
  },
  'bakery': {
    label: 'Bakery',
    section: 'food',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorpstage/SBX20210915_Croissant-onGreen?wid=200',
  },
  'treats': {
    label: 'Treats',
    section: 'food',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorpstage/SBX20181129_BirthdayCakePop?wid=200',
  },
  'lite-bites': {
    label: 'Lite Bites',
    section: 'food',
    image: 'https://cloudassets.starbucks.com/is/image/sbuxcorp/SBX20221206_CheeseFruitProteinBox?wid=200',
  },
};

const productsCode = fs.readFileSync(path.join(root, 'js', 'products-data.js'), 'utf8');
eval(productsCode.replace('window.MOON_PRODUCTS', 'var MOON_PRODUCTS'));

function parseCsvRows(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').trim().split(/\r?\n/).slice(1);
  return lines.filter(Boolean).map(function (line) {
    const parts = line.match(/("(?:[^"]|"")*"|[^,]+)(?=,|$)/g) || [];
    return parts.map(function (p) {
      p = p.trim();
      if (p.startsWith('"') && p.endsWith('"')) {
        return p.slice(1, -1).replace(/""/g, '"');
      }
      return p;
    });
  });
}

function normName(name) {
  return String(name || '').replace(/Caffè/g, 'Café').trim().toLowerCase();
}

function inferForm(id, name, slug) {
  const matches = Object.values(MOON_PRODUCTS).filter(function (p) {
    return String(p.id) === String(id);
  });
  if (matches.length === 1) return matches[0].form;
  const byName = matches.find(function (p) { return normName(p.name) === normName(name); });
  if (byName) return byName.form;
  if (/^iced /i.test(name)) return 'iced';
  if (slug === 'cold-coffee' || slug === 'frappuccino-blended-beverage') return 'iced';
  if (slug === 'bakery' || slug === 'treats' || slug === 'lite-bites') return 'single';
  return 'hot';
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function imgThumb(url) {
  if (!url) return '';
  return url.includes('?') ? url + '&wid=200' : url + '?wid=200';
}

function logoImg(depth) {
  const src = depth === 0 ? '../MCoffee_Logo.png' : '../../MCoffee_Logo.png';
  return `<img src="${src}" alt="Moon's Coffee" width="51" height="51">`;
}

function previewBanner(depth) {
  const up = depth === 0 ? '..' : '../..';
  return `<div class="menu-preview-banner" role="status">
  <strong>Vista previa</strong> — Menú curado (${new Date().toLocaleDateString('es-ES')})
  · <a href="${up}/starbucks_menu.html">Ver menú completo</a>
</div>`;
}

function head(title, depth) {
  const css = depth === 0 ? '../style.css' : '../../style.css';
  const menuCss = depth === 0 ? '../menu.css' : '../../menu.css';
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escHtml(title)} — Vista previa del menú Moon's Coffee">
  <title>${escHtml(title)}: Moon's Coffee</title>
  <link rel="stylesheet" href="${css}">
  <link rel="stylesheet" href="${menuCss}">
  <style>
    .menu-preview-banner{background:#00754a;color:#fff;text-align:center;padding:10px 16px;font-size:14px;line-height:1.5}
    .menu-preview-banner a{color:#fff;text-decoration:underline}
  </style>
</head>
<body>`;
}

function nav(depth) {
  const home = depth === 0 ? '../starbucks_homepage.html' : '../../starbucks_homepage.html';
  const menu = depth === 0 ? 'starbucks_menu.html' : '../starbucks_menu.html';
  const rewards = depth === 0 ? '../starbucks_rewards.html' : '../../starbucks_rewards.html';
  const gift = depth === 0 ? '../starbucks_giftcards.html' : '../../starbucks_giftcards.html';
  const cart = depth === 0 ? '../cart.html' : '../../cart.html';
  return `${previewBanner(depth)}
<nav id="main-nav">
  <div class="nav-left">
    <a href="${home}" class="nav-logo" aria-label="Moon's Coffee home">${logoImg(depth)}</a>
    <ul class="nav-links">
      <li><a href="${menu}" class="active">Menu</a></li>
      <li><a href="${rewards}">Rewards</a></li>
      <li><a href="${gift}">Gift Cards</a></li>
    </ul>
  </div>
  <div class="nav-right">
    <a href="#" class="find-store">Find a store</a>
    <a href="#" class="btn-signin">Sign in</a>
    <a href="#" class="btn-join">Join now</a>
    <a href="${cart}" class="nav-cart" aria-label="View cart">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>
      <span class="cart-badge" style="display:none"></span>
    </a>
  </div>
  <button class="nav-toggle" aria-label="Open menu" aria-expanded="false">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M3 6h18M3 12h18M3 18h18"/>
    </svg>
  </button>
</nav>`;
}

function sidebar(categories, activeSlug, depth) {
  const menuIndex = depth === 0 ? 'starbucks_menu.html' : '../starbucks_menu.html';
  const drinks = categories.filter(function (c) { return c.section === 'drinks'; });
  const food = categories.filter(function (c) { return c.section === 'food'; });

  function links(list) {
    return list.map(function (c) {
      const href = depth === 0 ? 'menu/' + c.slug + '.html' : c.slug + '.html';
      const cls = c.slug === activeSlug ? ' class="active"' : '';
      return `<li><a href="${href}"${cls}>${escHtml(c.label)}</a></li>`;
    }).join('\n            ');
  }

  return `<aside class="menu-sidebar" aria-label="Menu categories">
    <nav>
      <div class="sidebar-group">
        <a href="${menuIndex}" class="sidebar-heading">Menú curado</a>
      </div>
      <div class="sidebar-group">
        <span class="sidebar-heading">Drinks</span>
        <ul>${links(drinks)}</ul>
      </div>
      <div class="sidebar-group">
        <span class="sidebar-heading">Food</span>
        <ul>${links(food)}</ul>
      </div>
    </nav>
  </aside>`;
}

function footer(depth) {
  const cartJs = depth === 0 ? '../js/cart.js' : '../../js/cart.js';
  return `<footer>
  <div class="footer-inner">
    <p class="footer-copy">&copy; 2024 Moon's Coffee. Vista previa del menú.</p>
  </div>
</footer>
<script src="${cartJs}"></script>
<script>
  const nav = document.getElementById('main-nav');
  const toggle = nav.querySelector('.nav-toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
</script>
</body>
</html>`;
}

function productCard(item, depth) {
  const productBase = depth === 0 ? '../product.html' : '../../product.html';
  const href = productBase + '?id=' + encodeURIComponent(item.id) + '&form=' + encodeURIComponent(item.form);
  return `          <a href="${href}" class="product-card">
            <div class="product-circle">
              <img src="${escHtml(imgThumb(item.image))}" alt="" loading="lazy">
            </div>
            <span class="product-name">${escHtml(item.name)}</span>
          </a>`;
}

// ── Load categories from presets ──
const csvFiles = fs.readdirSync(presetsDir)
  .filter(function (f) { return f.endsWith('.csv') && !EXCLUDE.has(f) && f.startsWith("presets_Moon's - "); })
  .sort();

const categories = [];

for (const file of csvFiles) {
  const slug = file.replace(/^presets_Moon's - /, '').replace(/\.csv$/, '');
  const meta = META[slug] || {
    label: slug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }),
    section: 'drinks',
    image: '',
  };
  const rows = parseCsvRows(path.join(presetsDir, file));
  const items = rows.map(function (cols) {
    return {
      id: cols[0],
      name: cols[1],
      image: cols[5] || '',
      form: inferForm(cols[0], cols[1], slug),
    };
  });
  if (!items.length) continue;
  categories.push({ slug: slug, label: meta.label, section: meta.section, image: meta.image, items: items });
}

fs.mkdirSync(outMenu, { recursive: true });

// ── Category pages ──
for (const cat of categories) {
  const cards = cat.items.map(function (item) { return productCard(item, 1); }).join('\n');
  const html = [
    head(cat.label, 1),
    nav(1),
    `\n<nav class="menu-subnav" aria-label="Menu sections"><div class="menu-subnav-inner"><a href="../starbucks_menu.html" class="active">Menu</a></div></nav>`,
    `\n<div class="menu-page">`,
    sidebar(categories, cat.slug, 1),
    `  <main class="menu-main">
    <nav class="menu-breadcrumb" aria-label="Breadcrumb">
      <a href="../starbucks_menu.html">Menu</a>
      <span class="menu-breadcrumb-sep" aria-hidden="true">/</span>
      <span>${escHtml(cat.label)}</span>
    </nav>
    <h1 class="menu-page-title">${escHtml(cat.label)}</h1>
    <hr class="menu-section-rule menu-title-rule">
    <section class="catalog-section">
      <div class="product-grid">
${cards}
      </div>
    </section>
  </main>
</div>`,
    footer(1),
  ].join('\n');

  fs.writeFileSync(path.join(outMenu, cat.slug + '.html'), html, 'utf8');
  console.log('  menu/' + cat.slug + '.html (' + cat.items.length + ' productos)');
}

// ── Main menu index ──
function categoryRow(cat) {
  const img = cat.image || (cat.items[0] && cat.items[0].image) || '';
  return `        <a href="menu/${cat.slug}.html" class="menu-category-row">
          <div class="menu-category-circle">
            <img src="${escHtml(imgThumb(img))}" alt="" loading="lazy">
          </div>
          <span class="menu-category-name">${escHtml(cat.label)} <small>(${cat.items.length})</small></span>
        </a>`;
}

const drinks = categories.filter(function (c) { return c.section === 'drinks'; });
const food = categories.filter(function (c) { return c.section === 'food'; });
const totalItems = categories.reduce(function (n, c) { return n + c.items.length; }, 0);

const indexHtml = [
  head('Menu', 0),
  nav(0),
  `\n<nav class="menu-subnav" aria-label="Menu sections"><div class="menu-subnav-inner"><a href="starbucks_menu.html" class="active">Menu</a></div></nav>`,
  `\n<div class="menu-page">`,
  sidebar(categories, null, 0),
  `  <main class="menu-main">
    <h1 class="menu-page-title">Menu</h1>
    <p style="margin:-8px 0 24px;color:#666;">${totalItems} productos en ${categories.length} categorías</p>
    <section class="menu-section" id="drinks">
      <h2 class="menu-section-title">Drinks</h2>
      <hr class="menu-section-rule">
      <div class="menu-category-grid">
${drinks.map(categoryRow).join('\n')}
      </div>
    </section>
    <section class="menu-section" id="food">
      <h2 class="menu-section-title">Food</h2>
      <hr class="menu-section-rule">
      <div class="menu-category-grid">
${food.map(categoryRow).join('\n')}
      </div>
    </section>
  </main>
</div>`,
  footer(0),
].join('\n');

fs.writeFileSync(path.join(outRoot, 'starbucks_menu.html'), indexHtml, 'utf8');
console.log('\nCreated menu-preview/starbucks_menu.html');
console.log('Total: ' + totalItems + ' productos, ' + categories.length + ' categorías');
