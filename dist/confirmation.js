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
        <div class="slipTotal"><span>Total GTAW</span><b>$${Number(p.amount)}</b></div>
        <div class="slipEnd">✦ &nbsp; ${title} · Fleeca &nbsp; ✦</div>
        <button type="button" class="saveSlip"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg> Imprimir o guardar PDF</button>
      </article>
    </div>
  </div>`
}

export function animateOrder(stage,code) {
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
  stage.querySelector('.saveSlip').onclick=()=>window.print()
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
