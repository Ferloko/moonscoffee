// Tarifas originales de js/config-schema.js, en centavos de GTAW.
import {product} from './data.js'
const rates = {cafe:445, frio:525, brew:495, frappe:545, te:345, icedTea:395,
  chocolate:425, matcha:495, food:495, batidos:495, frescas:395}
const sizes = {Kids:0, Short:-50, Tall:0, Grande:50, Venti:100, 'Venti Cold':125, Trenta:175,
  Single:0, Double:0, Triple:0, Quad:0}
const milk = {'2 %':0, Entera:0, Desnatada:0, Avena:80, Almendra:80, Coco:80, Soja:80}
const foam = {'Sin espuma fría':0, 'Espuma fría':125, 'Espuma de vainilla':125}
export const money = cents => '$'+(cents/100).toFixed(2)

function type(p) {
  const id = p.refs[0]
  if (!p.drink || [6001,6036].includes(id)) return 'food'
  if (id === 6055) return 'brew'
  if ([5955,5972].includes(id)) return 'cafe'
  if ([6010,6085].includes(id)) return 'icedTea'
  if ([5956,6000,6006,6037,6052].includes(id)) return 'chocolate'
  if (id === 6698) return 'frio'
  return p.cat
}
export function options(p) {
  const kind = type(p)
  if (kind === 'food') return {}
  const id = p.refs[0]
  let list = ['Tall','Grande','Venti']
  if (['cafe','te','chocolate'].includes(kind) && ![6000,6037].includes(id)) list.unshift('Short')
  if ([6000,6037,6055,6010,6085].includes(id)) list.push('Trenta')
  if (kind === 'chocolate') list.unshift('Kids')
  if ([5999,6056].includes(id)) list = ['Short']
  if ([5943,5945].includes(id)) list = ['Single','Double','Triple','Quad']
  const fields = {size:Object.fromEntries(list.map(k=>[k,sizes[k]]))}
  if (!['te','icedTea','frescas'].includes(kind) && ![6000,6037].includes(id)) fields.milk = milk
  if (['brew','frio'].includes(kind)) fields.foam = foam
  return fields
}
export function defaults(p) {
  return Object.fromEntries(Object.entries(options(p)).map(([k,choices]) =>
    [k,k === 'size' && 'Grande' in choices ? 'Grande' : Object.keys(choices)[0]]))
}
export function price(p, selection = defaults(p)) {
  const fields = options(p)
  if (!selection || typeof selection !== 'object' || Array.isArray(selection) ||
      Object.keys(selection).length !== Object.keys(fields).length) return NaN
  let total = rates[type(p)]
  for (const [k, choices] of Object.entries(fields)) {
    if (typeof selection[k] !== 'string' || !Object.hasOwn(choices, selection[k])) return NaN
    total += choices[selection[k]]
  }
  return total
}
export const unit = row => price(product(row.id),row.selection)
export const describe = row => Object.values(row.selection ?? defaults(product(row.id))).join(' · ')
export function breakdown(cart,method) {
  const subtotal = cart.reduce((sum,row)=>sum + unit(row)*row.q,0)
  const shipping = method === 'envio' ? 299 : 0
  const tax = Math.round((subtotal+shipping)*875/10000)
  const total = subtotal+shipping+tax
  // Fleeca V2 solo recibe dólares enteros. El cliente ve el ajuste antes de salir.
  const amount = Math.round(total/100)
  return {subtotal,shipping,tax,total,amount,adjustment:amount*100-total}
}
