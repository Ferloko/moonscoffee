import {product} from './data.js'
import {breakdown,money,unit,describe} from './prices.js'
import {link,icon} from './ui.js'

const $ = s=>document.querySelector(s)
const line = (title,value)=>'<div class="row"><span>'+title+'</span><b>'+value+'</b></div>'
const pendingLink = '<a class="under" href="/pago/">Consultar el pago anterior ↗</a>'
const methods = {local:'En barra',auto:'En coche',envio:'A domicilio'}
const address = 'Portola Drive · Rockford Hills'
let generation = 0, stopEffects
const checked = new Map()
async function call(path,data) {
  const res = await fetch('/api/'+path,{
    method:data?'POST':'GET', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(25000)
  }).catch(()=>null)
  const result = await res?.json().catch(()=>null)
  if (!res?.ok || !result) throw Error(result?.error || 'No hay conexión con la tienda. Inténtalo de nuevo más tarde.')
  return result
}

function amounts(cart,method) {
  const t = breakdown(cart,method)
  return line('Subtotal',money(t.subtotal))+
    line('Entrega',t.shipping?money(t.shipping):'Sin coste')+
    line('Impuesto · 8,75 %',money(t.tax))+
    (t.adjustment?line('Redondeo Fleeca',(t.adjustment>0?'+':'−')+money(Math.abs(t.adjustment))):'')+
    '<div class="payTotal">'+line('Total','$'+t.amount)+'</div>'
}

function summary(cart,checkout) {
  return `<aside class="bill dark"><h2>Resumen</h2>
    ${checkout?cart.map(r=>line(r.q+' × '+product(r.id).name,money(r.q*unit(r)))).join('')+'<hr>':''}
    <div id="amounts">${amounts(cart,'local')}</div>
    ${checkout?`<button form="details" class="primary" id="pay" disabled>Conectando con Fleeca…</button>
      <p id="bank" role="status"></p><p id="error" role="alert"></p>`:
      '<a class="primary" href="/checkout/">Continuar al pago ↗</a><p>Importe para recogida. Puedes elegir envío en el siguiente paso.</p>'}
    </aside>`
}
function fields() {
  return `<form id="details" class="orderForm" autocomplete="off">
    <fieldset><legend>¿Cómo lo quieres?</legend><div class="switch">
    ${Object.entries(methods).map(([key,title])=>`<label><input type="radio" name="method" value="${key}" ${key==='local'?'checked':''}><span>${title}</span></label>`).join('')}</div></fieldset>
    <p id="place">${icon('pin')} ${address}<br>Horario variable · 15:00 — 23:00</p>
    <label hidden id="destination">Dirección en GTAW<input name="address" minlength="5" maxlength="150" placeholder="Calle, número y zona"></label>
    <h2>Datos del personaje</h2>
    <p>Usa solo datos del juego. Te contactaremos en GTAW si hace falta.</p>
    <label>Nombre y apellido<input name="name" required minlength="2" maxlength="65" placeholder="Nombre del personaje"></label>
    <label>Teléfono de GTAW<input type="tel" name="phone" required minlength="3" maxlength="22" placeholder="Número dentro del juego"></label>
    ${link('/carrito/','Editar carrito')}
  </form>`
}
export function shop({state,save,esc,row,page}) {
  const root = $('#purchase')
  const revision = ++generation
  const cart = state.cart
  if (page==='pago') return resultPage()
  const historyLink=state.payment?.finished==='paid' ? link('/pago/',state.payment.surveyed?'Ver mi último pedido':'Ver y valorar mi último pedido') :
    state.payment && !state.payment.finished ? pendingLink : ''
  if (!cart.length) {
    root.innerHTML = '<div class="orderForm"><h2>El carrito está vacío</h2>'+link('/carta/','Buscar algo rico')+historyLink+'</div>'
    return
  }
  const checkout = page==='checkout'
  root.innerHTML = (historyLink?'<div class="pending">'+historyLink+'</div>':'')+
    '<div class="orderGrid">'+(checkout ? fields() :
      '<div class="lines">'+cart.map((r,i)=>'<div class="orderRow">'+row(r,true,i)+'<button class="remove" data-remove="'+i+'" aria-label="Eliminar '+esc(product(r.id).name)+'">Eliminar</button></div>').join('')+
      link('/carta/','Seguir comprando')+'</div>')+summary(cart,checkout)+'</div>'
  for (const b of root.querySelectorAll('[data-remove]')) b.onclick=()=>{cart.splice(+b.dataset.remove,1);save()}
  if (!checkout) return
  const form = $('#details'), pay = $('#pay')
  let config
  function refresh() {
    const method = form.elements.method.value
    $('#place').hidden = method==='envio'
    $('#destination').hidden = method!=='envio'
    form.elements.address.required = method==='envio'
    form.elements.address.disabled = method!=='envio'
    $('#amounts').innerHTML = amounts(cart,method)
    if (config) pay.textContent = config.ready ? (config.live?'Pagar':'Probar pago')+' $'+breakdown(cart,method).amount+' con Fleeca ↗' : 'Fleeca no disponible'
  }
  form.onchange=refresh
  refresh()
  call('checkout').then(data=>{
    if (generation!==revision) return
    config=data
    pay.disabled=!data.ready
    $('#bank').textContent=!data.ready ? 'El pago en línea aún no está habilitado. Guardamos tu carrito para más tarde.' :
      data.live ? 'Autorizarás el pago en Fleeca con dólares de GTA World.' : 'Modo de prueba. Sin cargos ni pedidos al local.'
    refresh()
  }).catch(e=>{if (revision===generation){pay.textContent='Sin conexión';$('#error').textContent=e.message}})
  form.onsubmit=async e=>{
    e.preventDefault()
    if (!config?.ready || pay.disabled) return
    const values = Object.fromEntries(new FormData(form))
    const payload = {...values,cart,amount:breakdown(cart,values.method).amount,live:config.live}
    pay.disabled=true
    pay.textContent='Preparando el pago…'
    $('#error').textContent=''
    try {
      const fingerprint = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload))))).join('-')
      const attempt = state.attempt?.fingerprint===fingerprint ? state.attempt.id : crypto.randomUUID()
      if (state.payment && !state.payment.finished && state.attempt?.fingerprint===fingerprint) {
        location.assign('/pago/')
        return
      }
      state.attempt={fingerprint,id:attempt}
      localStorage.setItem('moon-coffee-1',JSON.stringify(state))
      const data=await call('checkout',{...payload,attempt})
      if (revision!==generation) return
      state.payment={...data,cart:structuredClone(cart),method:values.method}
      localStorage.setItem('moon-coffee-1',JSON.stringify(state))
      location.assign(data.url)
    } catch (e) {
      if (revision!==generation) return
      $('#error').textContent=e.message
      pay.disabled=false
      refresh()
    }
  }

  async function resultPage() {
    const p=state.payment
    stopEffects?.()
    document.body.classList.remove('orderSuccess')
    const id=new URLSearchParams(location.search).get('payment_id')
    if (!p || (id && p.id!==id)) {
      root.innerHTML='<div class="orderForm"><h2>Sin comprobante local</h2><p>Abre el pedido en el navegador desde el que iniciaste el pago. Revisa tu cuenta de Fleeca antes de repetir la compra.</p>'+link('/carrito/','Ver carrito')+'</div>'
      return
    }
    const receipt = (title,text,actions='')=>{
      root.innerHTML=`<div class="orderGrid"><div class="orderForm"><p class="micro">${esc(p.code)} · ${methods[p.method]}</p><h2>${title}</h2><p>${esc(text)}</p>${actions}</div>
        <aside class="bill dark"><h2>Tu pedido</h2>${p.cart.map(r=>line(r.q+' × '+product(r.id).name,money(unit(r)*r.q))).join('')}<hr>${line('Total','$'+p.amount)}</aside></div>`
    }
    if (checked.has(p.id)) {
      const verified=checked.get(p.id)
      if (verified.state==='failed') receipt('Pago rechazado','Tu carrito sigue guardado.',link('/checkout/','Volver al pago'))
      else {
        try {
          const {confirmation,animateOrder}=await import('./confirmation.js')
          if(revision!==generation) return
          root.innerHTML=confirmation({...p,live:verified.live,amount:verified.amount},methods[p.method],esc)
          document.body.classList.add('orderSuccess')
          const onSurvey=verified.live ? async answers=>{
            const result=await call('survey',{...answers,id:p.id,amount:verified.amount,receipt:p.receipt})
            if (!result.submitted) throw Error('No pudimos guardar tu valoración. Inténtalo de nuevo.')
            p.surveyed=true
            // No reemplazar el carrito si cambió en otra pestaña mientras se enviaba.
            try {
              const current=JSON.parse(localStorage.getItem('moon-coffee-1'))
              if(current?.payment?.id===p.id){
                current.payment.surveyed=true
                localStorage.setItem('moon-coffee-1',JSON.stringify(current))
              }
            } catch {}
            return result
          } : null
          stopEffects=animateOrder(root.firstElementChild,p.code,onSurvey)
        } catch {
          document.body.classList.remove('orderSuccess')
          receipt(verified.live?'Pago confirmado':'Prueba completada',verified.live?'Guarda tu número de pedido. '+address+'.':'No hubo ningún cargo.',link('/carta/','Volver a la carta'))
        }
      }
      return
    }
    root.innerHTML='<div class="verifying"><img src="/assets/moon.png" alt=""><p>Comprobando el pago con Fleeca…</p></div>'
    let data, message
    try {data=await call('fleeca/status',{id:p.id,amount:p.amount,receipt:p.receipt})}
    catch(e){message=e.message}
    if (revision!==generation) return
    if (['paid','failed'].includes(data?.state)) {
      const alreadyPaid=p.finished==='paid'
      checked.set(p.id,data)
      p.finished=data.state
      p.live=data.live
      delete state.attempt
      delete p.url
      if (!alreadyPaid && data.state==='paid' && data.live) {
        for (const item of p.cart) {
          const found=cart.find(r=>r.id===item.id && describe(r)===describe(item) && r.note===item.note)
          if (found) found.q-=item.q
        }
        state.cart=cart.filter(r=>r.q>0)
      }
      save()
      return
    }
    receipt('Pago pendiente',message || 'Aún no recibimos confirmación. Puedes terminar el pago en Fleeca o volver a comprobarlo en unos segundos.',
      '<button class="primary" id="verify" disabled>Comprobar estado</button><a class="under" id="resume">Volver a Fleeca ↗</a>'+link('/carrito/','Ver carrito'))
    if (/^https:\/\/(banco-es|banking|fleeca)\.gta\.world\//.test(p.url)) $('#resume').href=p.url
    const verify=$('#verify')
    setTimeout(()=>{verify.disabled=false},12000)
    verify.onclick=resultPage
  }
}
