import {createHash, createHmac, timingSafeEqual} from 'node:crypto'
import {product} from '../dist/data.js'
import {price,breakdown,defaults,describe,money} from '../dist/prices.js'
import {check, uuid, parse} from './http.js'
import {durable, read, put, reserve, release} from './ledger.js'

const env = process.env
const key = env.FLEECA_API_KEY?.trim()
const base = (env.FLEECA_BASE_URL || 'https://banco-es.gta.world').replace(/\/+$/, '')
const live = env.FLEECA_MODE === '1'
const mode = Number(live)
const hosts = ['https://banco-es.gta.world','https://banking.gta.world']
export const config = {live, ready:Boolean(key && hosts.includes(base) && (!live || (durable && env.VERCEL_ENV !== 'preview')))}
const sign = raw => createHmac('sha256',key).update(raw).digest('hex')
function valid(raw, hex) {
  return typeof hex === 'string' && /^[a-f0-9]{64}$/i.test(hex)
    && timingSafeEqual(Buffer.from(sign(raw),'hex'),Buffer.from(hex,'hex'))
}
function enabled(){
  check(config.ready, 'El pago con Fleeca aún no está disponible. Conservamos tu carrito.', 503)
}

function field(s, min, max) {
  check(typeof s === 'string' && s.trim().length >= min && s.length <= max && !/[\x00-\x1f]/.test(s), 'Revisa los datos de tu pedido.')
  return s.trim()
}
export function quote(input) {
  const {cart, name, phone, method, address} = input || {}
  check(Array.isArray(cart) && cart.length && cart.length <= 50,'Elige entre 1 y 50 artículos.')
  const items = cart.map(row => {
    const p = product(row?.id)
    check(p && Number.isInteger(row.q) && row.q >= 1 && row.q <= 30, 'Revisa los productos y las cantidades.')
    const selection = row.selection ?? defaults(p)
    const unit = price(p,selection)
    check(Number.isInteger(unit), 'Revisa las opciones de tu producto.')
    return {id:p.id, name:p.name, q:row.q, note:field(row.note ?? '',0,120), selection, unit}
  })
  check(items.reduce((n,i) => n+i.q,0) <= 50,'Máximo de 50 unidades por pedido.')
  check(['local','auto','envio'].includes(method),'Elige cómo recibir el pedido.')
  check(typeof phone === 'string' && /^[0-9 +()-]{3,22}$/.test(phone) && /\d{3}/.test(phone),'Revisa el teléfono del personaje.')
  return {items, ...breakdown(items,method), name:field(name,2,65), phone, method, address:method === 'envio' ? field(address,5,150) : ''}
}

async function bank(path, body) {
  const result = await fetch(base+'/api/v2/'+path, {
    method:body ? 'POST':'GET', headers:{Authorization:'Bearer '+key,Accept:'application/json','Content-Type':'application/json'},
    body:body ? JSON.stringify(body) : undefined, signal:AbortSignal.timeout(10000), redirect:'error'
  })
  check(result.status !== 429,'Espera un minuto antes de volver a consultar Fleeca.',429)
  check(result.ok,'Fleeca no pudo tramitar la solicitud. Vuelve a intentarlo más tarde.',502)
  const data = await result.json()
  return data.data ?? data
}

function receipt(id,amount) {
  return sign('moons:receipt:'+mode+':'+id+':'+amount)
}

export async function start(input) {
  enabled()
  const order = quote(input)
  const {attempt} = input
  check(uuid(attempt))
  check(input.amount === order.amount && input.live === live,'Ha cambiado el importe o el modo de pago. Recarga la página.',409)
  const digest = createHash('sha256').update(JSON.stringify(order)).digest('hex')
  const slot = 'attempt:'+attempt
  if (durable && !await reserve(slot,{digest},45)) {
    const prior = await read(slot)
    check(prior?.digest === digest && prior?.result,'Hay un pago en curso. Espera unos segundos y vuelve a intentarlo.',409)
    return prior.result
  }
  const code = 'MC-'+attempt.slice(0,8).toUpperCase()
  const payment = await bank('payment',{amount:order.amount,mode,description:'Moon’s Coffee · '+code})
  const id = payment.payment_id
  const url = new URL(payment.payment_link || payment.payment_url)
  check(uuid(id) && [base,'https://fleeca.gta.world'].includes(url.origin) && !url.username && !url.password,
    'Fleeca devolvió un enlace de pago no válido.',502)
  const result = {id, code, url:url.href, amount:order.amount, receipt:receipt(id,order.amount)}
  if (durable) {
    check(await reserve('order:'+id,{...order,code,id,mode,created:new Date().toISOString()}),'Pago duplicado.',409)
    await put(slot,{digest,result})
  }
  return result
}

async function notify(order) {
  if (!live || !env.RESEND_API_KEY || !env.RESEND_TO_EMAIL || !env.RESEND_FROM) return
  if (await read('sent:'+order.id) || !await reserve('sending:'+order.id,1,30)) return
  try {
    const text = [
      'Pago verificado de $'+order.amount+' · '+order.id,
      order.name+' · '+order.phone,
      ({local:'En barra',auto:'En coche',envio:'Entrega'})[order.method]+' '+order.address,
      ...order.items.map(i=>i.q+' × '+i.name+' '+describe(i)+' · '+money(i.q*i.unit)+(i.note?' ('+i.note+')':''))
    ].join('\n')
    const res = await fetch('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'moons-'+order.id},
      body:JSON.stringify({from:env.RESEND_FROM,to:[env.RESEND_TO_EMAIL],subject:'Moon’s Coffee · '+order.code,text}),
      signal:AbortSignal.timeout(7000)
    })
    if (!res.ok) throw Error('Resend')
    await put('sent:'+order.id,true)
  } finally {await release('sending:'+order.id)}
}

async function dispatch(order, isCallback) {
  try { await notify(order) }
  catch {
    // Un fallo de correo no convierte un pago confirmado en uno pendiente.
    console.error('Error de notificación en el pedido',order.code)
    check(!isCallback,'Aviso al local pendiente de reintento.',503)
  }
}

async function verified(id,amount,data,order,isCallback=false) {
  const bankMode = data.mode === 'sandbox' ? 0 : data.mode === 'live' ? 1 : data.mode
  check((data.payment_id === undefined || data.payment_id === id) && Number(data.amount) === amount &&
    [mode,String(mode)].includes(bankMode), 'Fleeca no confirmó los datos del pedido.',409)
  const state = data.status === 'payment_successful' ? 'paid' : data.status === 'payment_failed' ? 'failed' : 'pending'
  if (!order) return state
  if (state === 'paid') await reserve('paid:'+id,new Date().toISOString())
  if (await read('paid:'+id)) {
    await dispatch(order,isCallback)
    return 'paid'
  }
  if (state === 'failed') await put('failed:'+id,true)
  return state
}

async function receiptOrder(input) {
  enabled()
  const {id,amount,receipt:proof} = input || {}
  check(uuid(id) && Number.isSafeInteger(amount) && valid('moons:receipt:'+mode+':'+id+':'+amount,proof),'El comprobante de pago no es válido.',403)
  const order = durable ? await read('order:'+id) : null
  check(!durable || order?.amount === amount,'No encontramos este pedido.',404)
  return {id,amount,order}
}

export async function submitSurvey(input) {
  const {id,order} = await receiptOrder(input)
  check(live && order && await read('paid:'+id),'Solo puedes valorar un pedido confirmado.',403)
  const {productRating,serviceRating,comment=''}=input
  check([productRating,serviceRating].every(n=>Number.isInteger(n) && n>=1 && n<=5),
    'Puntúa el producto y el servicio del 1 al 5.')
  check(typeof comment==='string' && comment.length<=500,'El comentario admite hasta 500 caracteres.')
  const created=await reserve('survey:'+id,{
    code:order.code,products:order.items.map(i=>i.name),method:order.method,
    productRating,serviceRating,comment:comment.trim(),submittedAt:new Date().toISOString()
  })
  return {submitted:true,duplicate:!created}
}

export async function status(input) {
  const {id,amount,order}=await receiptOrder(input)
  if (order) {
    if (await read('paid:'+id)) {
      await dispatch(order,false)
      return {state:'paid',live,amount}
    }
    if (await read('failed:'+id)) return {state:'failed',live,amount}
    if (!await reserve('poll:'+id,true,12)) return {state:'pending',live,amount}
  }
  const state = await verified(id,amount,await bank('payments/'+id),order)
  return {state,live,amount}
}

export async function callback(request) {
  check(key,'Falta la clave del comercio.',503)
  const raw = Buffer.from(await request.arrayBuffer())
  const header = request.headers.get('x-fleeca-signature')?.replace(/^sha256=/i,'')
  check(valid(raw,header),'Firma no válida.',401)
  enabled()
  const event = parse(raw.toString('utf8'))
  const data = event?.data ?? event
  const id = data?.payment_id
  check(uuid(id))
  // Sin Redis solo se permite sandbox y el estado se consulta al volver del banco.
  if (!durable) return {ok:true}
  const order = await read('order:'+id)
  check(order,'Pago desconocido.',404)
  const remote = data.amount == null || data.mode == null || !data.status ? await bank('payments/'+id) : data
  await verified(id,order.amount,remote,order,true)
  return {ok:true}
}
