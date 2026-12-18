import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { products } from '../dist/data.js'

const files = readdirSync('dist', { recursive: true }).map(f => f.replaceAll('\\','/'))
const pages = files.filter(file => file.endsWith('index.html'))
const refs = new Set()
function check(path, source) {
  if (/^(#|%23)/i.test(path)) return
  const url = new URL(path, 'http://localhost/' + source)
  if (url.origin !== 'http://localhost') return
  const f = 'dist' + decodeURIComponent(url.pathname) + (url.pathname.endsWith('/') ? 'index.html' : '')
  assert(existsSync(f), source + ' → ' + f)
  refs.add(f)
}
for (const route of ['/', '/carta/', '/club/', '/gift-cards/', '/locales/']) check(route, '')
assert.equal(new Set(products.map(p => p.id)).size, products.length, 'ID duplicado')
for (const p of products) {
  check(p.url, '')
  check('/assets/' + p.img + '.webp', '')
}
for (const file of pages) {
  const html = readFileSync('dist/' + file, 'utf8')
  // El cuestionario genera el título al mostrar la primera pregunta.
  if (file === "test/index.html") assert(html.includes('id="quiz"'))
  else
    assert.equal((html.match(/<h1\b/g) || []).length, 1, file)
  for (const [, path] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) check(path, file)
}
for (const file of files.filter(f => f.endsWith('.css'))) {
  const css = readFileSync('dist/' + file, 'utf8')
  for (const [, path] of css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) check(path, file)
}
for (const key of ['latte','ice','roast','gift-0','gift-1','gift-2','gift-3']) check('/assets/' + key + '.webp', '')
console.log(pages.length + ' páginas, ' + products.length + ' productos y ' + refs.size + ' destinos locales verificados.')
