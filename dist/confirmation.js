import {product} from './data.js'
import {money,describe,unit,breakdown} from './prices.js'
import {icon,mark} from './ui.js'

const handoff = {
  local: 'Enseña tu número de pedido en la barra de Portola Drive, Rockford Hills.',
  auto: 'Al llegar en coche a Portola Drive, indica tu número de pedido al equipo.',
  envio: 'Recibirás tu pedido en la dirección indicada. Ten a mano tu número de pedido.'
}

function artwork(cart) {
  // Prioriza una bebida y su acompañamiento antes de repetir un producto.
  const all = cart.map(r=>product(r.id))
  const main = all.find(p=>p.drink) || all[0]
  const second = all.find(p=>!p.drink && p!==main) || all.find(p=>p!==main)
  const third = all.find(p=>p!==main && p!==second)
  const items = [main, second || (cart[0].q>1 ? main : null), third].filter(Boolean)
  return `<div class="lunarArt" aria-hidden="true">
    <div class="skyRings"><div class="orderOrbit"></div><div class="orderOrbit"></div><div class="orderOrbit"></div></div>
    <div class="sparkles">${[[9,35],[76,7],[88,32],[13,78],[86,83],[49,94],[21,13],[63,20],[94,59],[37,3]].map(([x,y],i)=>
      `<i style="left:${x}%;top:${y}%;--size:${[23,14,36,11][i%4]}px;--at:${i*85}ms"></i>`).join('')}</div>
    <div class="floatGroup count${items.length}">
      ${items.map((p,i)=>`<div class="floating piece${i} ${p.drink?'beverage':'snack'}"><div>
        <img src="/assets/pedido/${p.refs[0]}.webp" alt="" fetchpriority="high" width="640" height="640">
      </div></div>`).join('')}
    </div>
  </div>`
}

function ratingGroup(name,prompt) {
  const labels=['Muy mal','Mal','Regular','Bien','Excelente']
  return `<fieldset><legend>${prompt}</legend><div class="scoreRow">
    <div class="scoreStars">${labels.map((label,i)=>`<label>
      <input type="radio" name="${name}" value="${i+1}" aria-label="${i+1} de 5 · ${label}" required>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 15 8.6 22.2 9.4 17 14.4 18.3 21.5 12 18 5.7 21.5 7 14.4 1.8 9.4 9 8.6Z"/></svg>
    </label>`).join('')}</div>
    <span class="scoreText" aria-hidden="true">Sin valorar</span>
  </div></fieldset>`
}

function surveyForm(p,esc) {
  return `<dialog class="feedback" aria-labelledby="surveyTitle">
    <div class="feedbackHead">
      <button type="button" class="exitSurvey" aria-label="Cerrar encuesta">×</button>
      <small>Moon’s Coffee &nbsp; ✦ &nbsp; ${esc(p.code)}</small>
      <h3 id="surveyTitle">¿Qué tal tu <em>pedido?</em></h3>
    </div>
    <form method="dialog">
      <p class="feedbackIntro">Valora tu experiencia de 1 a 5 estrellas.</p>
      ${ratingGroup('productRating',p.cart.length>1?'Los productos':'El producto')}
      ${ratingGroup('serviceRating','El servicio')}
      <label class="commentBox">Comentario <span>Opcional</span>
        <textarea name="comment" maxlength="500" rows="3" placeholder="¿Qué te gustó o qué podríamos mejorar?"></textarea>
      </label>
      <p class="feedbackError" role="alert"></p>
      <button class="surveyAction" type="submit">Enviar valoración</button>
    </form>
    <div class="surveyDone" hidden>
      ${mark}<strong>¡Gracias por tu opinión!</strong>
      <p role="status"></p><button type="button" class="surveyAction">Volver al pedido</button>
    </div>
  </dialog>`
}

export function confirmation(p,method,esc) {
  const summary=breakdown(p.cart,p.method)
  const matches=summary.amount===p.amount
  const detail=(label,cents)=>`<div><span>${label}</span><span>${cents<0?'−':''}${money(Math.abs(cents))}</span></div>`
  const title=p.live?'Pago confirmado':'Prueba completada'
  const instructions=p.live?handoff[p.method]:'Pago de prueba. No hubo ningún cargo ni se envió el pedido al local.'
  return `<div class="celebrate">
    <div class="thanksCopy">
      <div class="paidLabel"><svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><path d="m12 20 5.5 5.5 11-12"/></svg>${title}</div>
      <h2>¡Gracias! <em>por tu pedido</em></h2>
      <p>${instructions}</p>
      <div class="thanksActions"><a href="/carta/">Volver a la carta <svg aria-hidden="true"><use href="#diagonal"/></svg></a>
      <button type="button" class="replay" title="Repetir animación" aria-label="Repetir animación"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/></svg></button></div>
    </div>
    ${artwork(p.cart)}
    <div class="slipHolder">
      <article class="coffeeSlip" aria-label="Tu pedido">
        <div class="slipTitle">${mark}<span>Moon’s Coffee</span></div>
        <div class="slipMeta">Portola Drive · Rockford Hills</div>
        ${p.live?'':'<b class="trial">Prueba · sin cobro</b>'}
        <div class="orderRef"><div><small>N.º de pedido</small><strong>${esc(p.code)}</strong></div>
          <button type="button" class="copyRef" aria-label="Copiar número de pedido" title="Copiar número de pedido">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V3h12v2"/></svg></button>
        </div>
        <div class="slipMethod">${icon('pin')}${esc(method)}</div>
        <ul>${p.cart.map(r=>`<li><b>${Number(r.q)} ×</b><div>${esc(product(r.id).name)}<small>${esc(describe(r))}</small>${r.note?`<small>${esc(r.note)}</small>`:''}</div><span>${matches?money(unit(r)*r.q):''}</span></li>`).join('')}</ul>
        ${matches?`<div class="slipCosts">${detail('Subtotal',summary.subtotal)}
         ${summary.shipping?detail('Envío',summary.shipping):''}
         ${detail('Impuesto · 8,75 %',summary.tax)}
         ${summary.adjustment?detail('Redondeo Fleeca',summary.adjustment):''}</div>`:''}
        <div class="slipTotal"><span>Total</span><b>$${Number(p.amount)}</b></div>
        <div class="slipEnd">✦ &nbsp; ${title} · Fleeca &nbsp; ✦</div>
        <button type="button" class="openSurvey surveyAction" data-done="${Boolean(p.surveyed)}" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 15 8.6 22.2 9.4 17 14.4 18.3 21.5 12 18 5.7 21.5 7 14.4 1.8 9.4 9 8.6Z"/></svg> Encuesta de satisfacción</button>
      </article>
    </div>
    ${surveyForm(p,esc)}
  </div>`
}

export function animateOrder(stage,code,sendSurvey) {
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const events=new AbortController()
  const {signal}=events
  const art=stage.querySelector('.lunarArt')
  let x=0,y=0,dx=0,dy=0,scroll=0,frame
  function paint() {
    frame=0
    if (media.matches || !stage.isConnected) return
    x+=(dx-x)*.1
    y+=(dy-y)*.1
    const box=art.getBoundingClientRect()
    const offset=Math.max(-1,Math.min(1,(innerHeight/2-box.top-box.height/2)/innerHeight))
    scroll+=(offset-scroll)*.13
    art.style.setProperty('--x',x.toFixed(3))
    art.style.setProperty('--y',y.toFixed(3))
    art.style.setProperty('--sy',scroll.toFixed(3))
    if (Math.abs(dx-x)+Math.abs(dy-y)+Math.abs(offset-scroll)>.002) request()
  }
  function request(){
    if (!frame && !media.matches) frame=requestAnimationFrame(paint)
  }
  stage.addEventListener('pointermove',e=>{
    if (e.pointerType==='touch') return
    dx=2*e.clientX/innerWidth-1
    dy=2*e.clientY/innerHeight-1
    request()
  },{signal})
  stage.addEventListener('pointerleave',()=>{dx=dy=0;request()},{signal})
  addEventListener('scroll',request,{passive:true,signal})
  addEventListener('resize',request,{signal})
  media.addEventListener('change',request,{signal})
  request()
  stage.querySelector('.replay').onclick=()=>{
    for(const a of stage.getAnimations({subtree:true})) {
      if(a instanceof CSSAnimation){a.currentTime=0;a.play()}
    }
  }
  setupSurvey(stage,sendSurvey)
  const copy=stage.querySelector('.copyRef')
  let timer
  copy.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(code)
      const text=stage.querySelector('.orderRef small')
      text.textContent='Número copiado'
      clearTimeout(timer)
      timer=setTimeout(()=>{text.textContent='N.º de pedido'},2000)
    } catch {
      const range=document.createRange()
      range.selectNodeContents(stage.querySelector('.orderRef strong'))
      getSelection().removeAllRanges()
      getSelection().addRange(range)
    }
  }
  return ()=>{events.abort();cancelAnimationFrame(frame);clearTimeout(timer)}
}

function setupSurvey(stage,send) {
  const button=stage.querySelector('.openSurvey')
  const dialog=stage.querySelector('.feedback')
  const form=dialog.querySelector('form')
  const submit=form.querySelector('button[type=submit]')
  const message=form.querySelector('.feedbackError')
  const done=dialog.querySelector('.surveyDone')
  const title=dialog.querySelector('h3')
  const close=()=>dialog.close()
  dialog.querySelector('.exitSurvey').onclick=close
  done.querySelector('button').onclick=close
  const showThanks=text=>{
    form.hidden=true
    done.hidden=false
    done.querySelector('p').textContent=text
    title.textContent='Encuesta de satisfacción'
    button.textContent=send?'Encuesta respondida':'Prueba completada'
    if(dialog.open) done.querySelector('button').focus()
  }
  if(!send){
    form.querySelector('.feedbackIntro').textContent='Demostración · Tus respuestas no se enviarán al local.'
    submit.textContent='Simular envío'
  } else if(button.dataset.done==='true'){
    showThanks('Ya recibimos tu valoración de este pedido.')
  }
  button.onclick=()=>dialog.showModal()
  form.onchange=e=>{
    if(e.target.type!=='radio')return
    e.target.closest('fieldset').querySelector('.scoreText').textContent=e.target.getAttribute('aria-label').split(' · ')[1]
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(submit.disabled)return
    if(!send)return showThanks('Prueba terminada. Tus respuestas no se han enviado.')
    const data=new FormData(form)
    message.textContent=''
    submit.disabled=true
    submit.textContent='Enviando…'
    try {
      const result=await send({productRating:Number(data.get('productRating')),
        serviceRating:Number(data.get('serviceRating')),comment:data.get('comment').trim()})
      showThanks(result.duplicate?'Ya recibimos tu valoración de este pedido.':'Hemos guardado tu valoración del producto y del servicio.')
    } catch(err) {
      message.textContent=err.message
      submit.disabled=false
      submit.textContent='Volver a intentar'
    }
  }
}
