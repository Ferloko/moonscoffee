import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {products,byRef} from '../dist/data.js'
import {breakdown} from '../dist/prices.js'
import {confirmation} from '../dist/confirmation.js'

function render(cart,live=true,method='local'){
  const {amount}=breakdown(cart,method)
  const order={code:'MC-DEMO',amount,cart,live,method}
  return confirmation(order,method,s=>String(s).replaceAll('<','&lt;'))
}

test('cada producto tiene su imagen para la confirmación',()=>{
  for (const p of products){
    const file='assets/pedido/'+p.refs[0]+'.webp'
    assert(existsSync('dist/'+file))
    const html=render([{id:p.id,q:1}])
    assert(html.includes(file))
    assert(html.includes('Pago confirmado'))
    assert(!html.includes('NaN'))
    assert(!/GTAW|guardar PDF/.test(html))
    assert(html.includes('Encuesta de satisfacción'))
    for(const field of ['productRating','serviceRating'])
      assert.equal(html.split('name="'+field+'"').length-1,5)
  }
})
test('el ticket incluye extras, envío y redondeo con el signo correcto',()=>{
  const html=render([
    {id:byRef(5939).id,q:1,selection:{milk:'Avena',size:'Grande',foam:'Espuma fría'},note:'<extra>'},
    {id:byRef(5966).id,q:1}
  ],true,'envio')
  for (const token of ['Avena','Espuma fría','Envío','$2.99','−$0.12','$17','5939.webp','5966.webp']) assert(html.includes(token))
  assert(!html.includes('<extra>'))
})
test('el modo de prueba se distingue de un pago confirmado',()=>{
  const html=render([{id:byRef(5952).id,q:2}],false)
  assert(html.includes('Prueba · sin cobro'))
  assert(!html.includes('Pago confirmado'))
})
