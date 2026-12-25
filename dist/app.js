import {invitation} from './cards.js'
import {unit,describe,money,breakdown} from './prices.js'
import {shop} from './shop.js'
import {products,product,categories,byRef,guides,slug} from './data.js'
import {icon,link,image,grid} from './ui.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const drawer=$('#drawer'),panel=$('#panel'),header=$('header'),menu=$('#menu'),mega=$('#mega'),page=document.body.dataset.page
const motion=matchMedia('(prefers-reduced-motion:reduce)'),params=new URLSearchParams(location.search)
const key='moon-coffee-1'
function read(){
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 return saved || {cart:[],favs:[],member:false,points:0,last:[]}
}
let state=read(),giftId="",redeem=false,toastID
function toast(text){
 $('#notice').textContent=text;$('#notice').classList.add('show')
 clearTimeout(toastID);toastID=setTimeout(()=>$('#notice').classList.remove('show'),2200)
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('El navegador impide guardar tus cambios.')}
 update()
}
const prizes=[
 {cost:4,title:'Algo de panadería',text:'Elige una pieza de panadería, como un croissant o un muffin.',cat:'dulces',pick:[5966],valid:items=>items.some(p=>p.cat==='dulces')},
 {cost:8,title:'Tu bebida favorita',text:'Café caliente, matcha, batido o frappé. Elige una bebida de la carta.',cat:'frappe',pick:[5952],valid:items=>items.some(p=>p.drink)},
 {cost:12,title:'Bebida y postre',text:'Combina una bebida con una porción de la sección de postres.',cat:'postres',pick:[5939,6049],valid:items=>items.some(p=>p.drink)&&items.some(p=>p.cat==='postres')}
]
let tier=4
const stars=n=>n+(n===1?' estrella':' estrellas')
function clubUpdate(){
 all('.points').forEach(el=>el.textContent=state.points)
 all('.score').forEach(el=>el.textContent=Math.min(12,state.points)+' / 12')
 all('.starMeter i').forEach((el,i)=>el.classList.toggle('inked',state.points>i))
 if(!$('#join'))return
 $('#join').innerHTML=state.member?'<a class="pill" href="/carta/">Elegir mi bebida</a>':'<button class="pill" id="activate">Unirme al Club</button>'
 const next=prizes.find(p=>state.points<p.cost)
 $('#activity').innerHTML=state.member?'<p class="statusLine">'+stars(state.points)+' disponibles</p><p>'+(next?'A '+stars(next.cost-state.points)+' del próximo premio.':'¡Ya puedes elegir cualquiera de los premios!')+'</p>'+(state.events||[]).map(event=>'<div class="entry"><div>'+new Date(event.time).toLocaleDateString('es',{month:'short',day:'numeric'})+' · '+(event.used?'Canje de '+stars(event.used):'Pedido simulado')+'</div><b>'+(event.diff>0?'+':'')+event.diff+' ★</b></div>').join(''):'<p>Activa tu tarjeta para llevar aquí la cuenta de tus estrellas.</p>'
 $('#history').innerHTML=state.last.length?state.last.map(r=>row(r,false)).join('')+'<button class="under" id="repeat">Volver a pedir</button>':'<p>Aquí verás tu última selección.</p>'+link('/carta/','Explorar la carta')
 const prize=prizes.find(o=>o.cost===tier)
 all('[data-tier]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tier===tier))
 const remaining=tier-state.points
 $('#rewardView').innerHTML='<div class="treat">'+prize.pick.map(n=>'<img src="/assets/treat-'+n+'.png" alt="">').join('')+'</div><div><p class="micro">'+(state.member?(remaining>0?(remaining===1?'Falta ':'Faltan ')+stars(remaining):'Premio disponible'):'Canje por '+stars(tier))+'</p><h3>'+prize.title+'</h3><p>'+prize.text+'</p><button class="pill" id="pickReward">'+(!state.member?'Activar mi tarjeta':remaining>0?'Ver la carta':'Preparar canje')+'</button></div>'
 $('#pickReward').onclick=()=>{
  if(!state.member){activate();return}
  if(remaining>0){location.href='/carta/';return}
  const items=state.cart.map(r=>product(r.id))
  for(let id of prize.pick){
    const p=byRef(id)
    if(!items.some(i=>p.drink?i.drink:i.cat===p.cat))add({id:p.id,note:'',q:1})
  }
  redeem=prize.cost;save();basket()
 }
}
function activate(){state.member=true;save();toast('Tu tarjeta de Moon’s Club está activa')}
all('[data-tier]').forEach(b=>b.onclick=()=>{tier=+b.dataset.tier;clubUpdate()})

function update(){
 const count=state.cart.reduce((s,r)=>s+r.q,0)
 $('#count').textContent=count?'('+count+')':''
 $('#bagBtn').setAttribute('aria-label','Carrito, '+count+' productos')
 if($('#saved'))$('#saved').innerHTML=state.favs.length?grid(state.favs.map(product)):'<div class="empty"><h2>Tu lista está vacía</h2><p>Pulsa el corazón de un producto para guardarlo aquí.</p>'+link('/carta/','Explorar la carta')+'</div>'
 all('[data-heart]').forEach(el=>{
  const fav=state.favs.includes(el.dataset.heart)
  el.setAttribute('aria-pressed',fav);el.setAttribute('aria-label',(fav?'Quitar de favoritos ':'Guardar en favoritos ')+product(el.dataset.heart).name)
 })
 $('.favLink').classList.toggle('active',state.favs.length>0)
 clubUpdate()
 if(page==='gift-cards')renderWallet()
 if($('#purchase'))shop({state,save,esc,row,page})
}
function nav(open){
 mega.hidden=!open
 document.body.classList.toggle('show-menu',open);menu.setAttribute('aria-expanded',open)
 $('main').inert=open;$('footer').inert=open
}
menu.onclick=()=>nav(mega.hidden)
mega.onclick=e=>{if(e.target===mega)nav(false)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mega.hidden){nav(false);menu.focus()}})
function refresh(){state=read();nav(false);update();if(drawer.open)basket()}
addEventListener('pageshow',e=>{if(e.persisted)refresh()})
addEventListener('storage',e=>{if(e.key===key)refresh()})
function esc(txt){
 const span=document.createElement('span');span.textContent=txt;return span.innerHTML
}
function row(r,editable=true,i=0){
 const p=product(r.id)
 return `<div class="item">${image(p.img)}<div><b>${editable?'':r.q+' × '}${p.name}</b><small>${esc(describe(r))}</small><small>${esc(r.note)}</small><strong>${money(r.q*unit(r))}</strong></div>${editable?`<div class="stepper"><button data-minus="${i}" aria-label="Quitar una unidad de ${p.name}">−</button>${r.q}<button data-plus="${i}" aria-label="Añadir una unidad de ${p.name}">+</button></div>`:''}</div>`
}
function add(r){
 if(state.cart.reduce((sum,item)=>sum+item.q,0)+r.q>50){toast('Máximo de 50 unidades por pedido');return false}
 let prev=state.cart.find(x=>x.id===r.id&&x.note===r.note&&describe(x)===describe(r)&&x.q+r.q<=30)
 if(prev)prev.q+=r.q
 else state.cart.push({...r})
 return true
}
function totals(){
 let total=0,drinks=0
 for(const r of state.cart){
   total+=r.q
   if(product(r.id).drink)drinks+=r.q
 }
 const can=prizes.filter(p=>state.member&&state.points>=p.cost&&p.valid(state.cart.map(r=>product(r.id))))
 if(!can.some(p=>p.cost===redeem))redeem=0
 const available=drinks-(redeem>=8?1:0)
 const gifts=available>0?(state.gifts||[]).filter(g=>g.left>0):[]
 const gift=gifts.find(g=>g.id===giftId)
 if(!gift)giftId=""
 return {total,drinks,can,gifts,gift,applied:gift?Math.min(available,gift.left):0}
}
function basket(){
 nav(false);const {total,can,gifts,gift,applied}=totals()
 $('#drawerTitle').textContent='Carrito'
 if(!state.cart.length)panel.innerHTML='<p>Tu bolsa está vacía. Elige algo de la carta para empezar.</p><a href="/carta/" class="primary">Explorar la carta</a>'
 else panel.innerHTML=state.cart.map((r,i)=>row(r,true,i)).join('')+`
 <div class="row">Subtotal <b>${money(breakdown(state.cart).subtotal)}</b></div>
 <a class="primary" href="/carrito/">Ir al carrito · ${total}</a>
 <a class="under" href="/carta/">Seguir eligiendo</a>
 <p class="micro">Portola Drive · Rockford Hills<br>Horario variable · 15:00 — 23:00</p>
 <details ${gift||redeem?'open':''}><summary>Copiar lista o simular con el Club +</summary>
 ${can.length?'<label>Premio de Moon’s Club · '+stars(state.points)+'<select id="redeem"><option value="0">Guardar mis estrellas</option>'+can.map(p=>'<option value="'+p.cost+'" '+(redeem===p.cost?'selected':'')+'>'+p.title+' · '+p.cost+' ★</option>').join('')+'</select></label>':''}
 ${gifts.length?'<label>Gift Card · Simulación<select id="applyGift"><option value="">Sin tarjeta</option>'+gifts.map(g=>'<option value="'+esc(g.id)+'" '+(g===gift?'selected':'')+'>Para '+esc(g.to)+' · '+g.left+' de '+g.qty+'</option>').join('')+'</select></label>':''}
 ${gift?'<p>Usarás '+beverages(applied)+' de tu tarjeta. Quedarán '+beverages(gift.left-applied)+'.</p>':''}
 ${state.member?'<p class="earn">Este pedido suma '+stars(totals().drinks-(redeem>=8?1:0))+(redeem?' y usa '+stars(redeem):'')+'.</p>':''}
  <div class="row">Unidades <b>${total}</b></div><button id="copy" class="primary">Copiar mi lista</button><button id="confirm" class="under">Simular pedido</button><p class="note">La simulación no envía pedidos ni genera cobros. Los premios y las tarjetas de prueba no descuentan saldo en Fleeca.</p></details>`
 if(state.payment?.finished==='paid')panel.insertAdjacentHTML('beforeend',link('/pago/',state.payment.surveyed?'Ver mi último pedido':'Ver y valorar mi último pedido'))
 if(!drawer.open){drawer.showModal();drawer.scrollTop=0}
}
async function copyList(){
 const txt="Moon’s Coffee · Portola Drive\n"+state.cart.map(r=>r.q+' × '+product(r.id).name+' '+describe(r)+(r.note?' ('+r.note+')':'')).join('\n')
 const b=$('#copy')
 try{await navigator.clipboard.writeText(txt);b.textContent='Lista copiada'}
 catch{
   const t=document.createElement('textarea');t.value=txt;t.readOnly=true;t.setAttribute('aria-label','Lista para copiar')
   panel.querySelector('textarea')?.remove();b.after(t);t.select();b.textContent='Seleccionar lista'
 }
}
async function confirm(){
 const {drinks,gift,applied}=totals()
 if(gift?.cloud){
   const btn=$('#confirm')
   btn.disabled=true
   try{
     gift.operation??=crypto.randomUUID()
     save()
     const data=await invitation(gift.id,'use',{count:applied,operation:gift.operation})
     gift.left=data.left
     delete gift.operation
     if(data.conflict){save();basket();toast('Saldo actualizado. Revisa tu pedido.');return}
   }catch(err){btn.disabled=false;toast(err.message);return}
 }else if(gift)gift.left-=applied
 giftId=""
 const used=redeem||0
 if(state.member){
   const diff=drinks-used-(used>=8?1:0)
   state.points+=diff
   state.events=[{time:Date.now(),diff,used},...(state.events||[])].slice(0,6)
 }
 state.last=state.cart;state.cart=[];redeem=false;save()
 $('#drawerTitle').textContent='Pedido simulado'
 panel.innerHTML='<p>Moon’s Coffee · Portola Drive</p>'+state.last.map(r=>row(r,false)).join('')+'<p>No se ha realizado ningún cobro ni enviado el pedido al local.</p>'+(gift?'<p>Gift Card para '+esc(gift.to)+' · Saldo simulado de '+beverages(gift.left)+'.</p>':'')+(state.member?'<p>'+(used?'Canjeaste '+stars(used)+'. ':'')+'Tu saldo en Moon’s Club es de '+stars(state.points)+'.</p>'+link('/club/','Ver mis estrellas'):'')+'<button class="primary" data-finish>Listo</button>'
 drawer.scrollTop=0;panel.querySelector('button').focus()
}
$('#bagBtn').onclick=basket
$('#close').onclick=()=>drawer.close()
drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()}
panel.onchange=e=>{
 if(e.target.id==="applyGift"){giftId=e.target.value;basket();$("#applyGift").focus()}
 if(e.target.id==='redeem'){redeem=+e.target.value;basket();$('#redeem').focus()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {heart,plus,minus,finish}=b.dataset
 if(heart){
   const active=state.favs.includes(heart)
   state.favs=active?state.favs.filter(k=>k!==heart):[...state.favs,heart]
   save();toast(active?'Eliminado de favoritos':'Guardado en favoritos')
 }
 if(plus!=null||minus!=null){
   const i=Number(plus??minus),r=state.cart[i]
   if(plus!=null && (r.q>=30 || totals().total>=50))return toast('Máximo de 30 por línea y 50 por pedido')
   r.q+=plus!=null?1:-1;if(!r.q)state.cart.splice(i,1)
   const target=drawer.open?panel:document;save();if(drawer.open)basket();target.querySelector('[data-'+(plus!=null?'plus':'minus')+'="'+i+'"]')?.focus({preventScroll:true})
 }
 if(b.id==='copy')copyList()
 if(b.id==='confirm')confirm()
 if(finish!=null)drawer.close()
 if(b.id==='activate')activate()
 if(b.id==='repeat'){state.last.forEach(add);save();basket()}
 if(b.id==='clear'){
   if(!b.dataset.ready){b.dataset.ready=1;b.textContent='Confirmar borrado';return}
   try{localStorage.removeItem(key)}catch{}
   refresh();b.textContent='Borrar mis datos';delete b.dataset.ready;toast('Se han borrado tus datos locales')
 }
})
if(page==='carta'){
 const input=$('#search'),tabs=all('[data-filter]')
 let type='all'
 function filter(){
   const q=slug(input.value)
   tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===type))
   let n=0
   all('.group').forEach(group=>{
     let visible=false
     for(const el of group.querySelectorAll('.tile')){
       const p=product(el.dataset.id)
       el.hidden=!(type==='all'||type===p.cat)||!slug([p.name,categories[p.cat],p.desc,p.note].join(' ')).includes(q)
       if(!el.hidden){visible=true;n++}
     }
     group.hidden=!visible
   })
   $('.empty').hidden=!!n;$('#visibleCount').textContent=n+(n===1?' producto':' productos')
 }
 function change(){
   let url=new URL(location.href);url.search=''
   if(type!=='all')url.searchParams.set('tipo',type)
   if(input.value.trim())url.searchParams.set('q',input.value)
   history.replaceState(null,'',url);filter()
 }
 function restore(){
   const q=new URLSearchParams(location.search)
   type=Object.hasOwn(categories,q.get('tipo'))?q.get('tipo'):'all'
   input.value=q.get('q')||'';filter()
   const tab=$('[data-filter][aria-pressed=true]');tab.parentNode.scrollLeft=tab.offsetLeft-20
 }
 tabs.forEach(b=>b.onclick=()=>{type=b.dataset.filter;change()})
 input.oninput=change
 $('#resetSearch').onclick=()=>{type='all';input.value='';change();input.focus()}
 addEventListener('pageshow',restore);restore()
}
if($('#config')){
 const p=product($('.pdp').dataset.item),form=$('#config'),r={id:p.id,q:1,note:''}
 function recalc(){
   r.note=$('#custom').value.trim()
   r.selection=Object.fromEntries(new FormData(form))
   $('#unitPrice').textContent=money(unit(r))
   $('#linePrice').textContent=money(unit(r)*r.q)
   $('#config output').textContent=r.q
   $('[data-step="-1"]').disabled=r.q===1;$('[data-step="1"]').disabled=r.q===30
 }
 all('[data-step]').forEach(b=>b.onclick=()=>{r.q+=Number(b.dataset.step);recalc()})
 form.onchange=recalc
 form.onsubmit=e=>{e.preventDefault();recalc();if(add(r)){save();basket()}}
 recalc();addEventListener('pageshow',recalc)
}
if($('#toggle3d')){
 const b=$('#toggle3d'),c=$('#pack'),portrait=$('.portrait'),still=portrait.querySelector('.drink')
 let view,x=0,target=0,playing=false
 function draw(){
   playing=false;if(c.hidden||!view)return
   const w=c.clientWidth,h=c.clientHeight
   x+=(target-x)*.14
   view.start();view.draw(b.dataset.shape,w/2,h*.47,Math.min(w*.77,h*.76),b.dataset.shape==='bag'?.05:.3,-.15+x*.98,.07-x*.23,0);view.end()
   if(Math.abs(x-target)>.003){playing=true;requestAnimationFrame(draw)}
 }
 function resize(){if(!c.hidden&&view){view.resize(c.clientWidth,c.clientHeight);draw()}}
 b.onclick=async()=>{
  if(!c.hidden){c.hidden=true;still.hidden=false;b.textContent=b.dataset.shape==='bag'?'Ver bolsa en 3D':'Ver en 3D';return}
  b.disabled=true
  try{
   if(!view){
    const {studio,loadArt}=await import('./scene.js')
    const logo=$('.word img')
    await Promise.all([logo.decode(),...['900 60px Sans','40px Mono','80px Hand'].map(font=>document.fonts.load(font))])
    view=studio(c,logo,await loadArt())
   }
   c.hidden=false;resize();still.hidden=true;b.textContent='Ver bebida'
  }catch{c.hidden=true;toast('La vista 3D no está disponible en este dispositivo.')}
  finally{b.disabled=false}
 }
 addEventListener('resize',resize)
 function aim(n){target=n;if(!playing&&view&&!c.hidden){playing=true;requestAnimationFrame(draw)}}
 if(!motion.matches){
  portrait.onpointermove=e=>{const box=portrait.getBoundingClientRect();aim((e.clientX-box.left)/box.width-.5)}
  portrait.onpointerleave=()=>aim(0)
 }
}
if(page==='test'){
 const steps=[
  ['¿Cómo la prefieres?',['Caliente','Con hielo','Batida']],
  ['¿Qué sabor te apetece?',['Algo clásico','Chocolate','Pistacho']],
  ['¿Qué intensidad?',['Suave y cremosa','Sabor marcado']]
 ]
 let answers=[]
 function quiz(){
  const i=answers.length
  let html=''
  if(i===steps.length){
   const [temp,flavor,intense]=answers
   const id=[[[5938,6084],[6006,5940],[6052,6056]],[[5939,5994],[5950,5941],[5993,6055]],[[6029,5958],[6030,5963],[6051,5992]]][temp][flavor][intense]
   const p=byRef(id)
   html=`<p class="micro">// Tu bebida · ${categories[p.cat]}</p><h1 class="${p.name.length>24?'long':''}">${p.name}</h1><p>${p.desc}</p>${link(p.url,'Ver mi bebida')}<button class="restart" data-restart>Repetir el test</button>`
   $('.scenePhoto').innerHTML=image(p.img,p.name,false);$('.scenePhoto').classList.add('result')
  }else{
   $('.scenePhoto').innerHTML=image('journal1','Café tostado',false)
   $('.scenePhoto').classList.remove('result')
   html=`<p class="micro">// Encuentra tu bebida · ${i+1} / 3</p><h1>${steps[i][0]}</h1>${steps[i][1].map((s,k)=>'<button class="answer" data-answer="'+k+'">'+s+'</button>').join('')}${i?'<button class="restart" data-prev>Anterior</button>':''}`
  }
  $('#quiz').innerHTML=html
 }
 $('#quiz').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-answer'))answers.push(Number(b.dataset.answer))
  else if(b.hasAttribute('data-prev'))answers.pop()
  else answers=[]
  quiz()
 }
 quiz()
}
if(page==='guias'){
 let index=0,remaining=0,until,interval
 function paint(){
   const s=Math.ceil(remaining/1000)
   $('#elapsed').textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 function stop(){clearInterval(interval);interval=null}
 function reset(){stop();remaining=guides[index][5]*1000;paint();$('#start').textContent='Empezar'}
 function recipe(){
  const [title,grind,dose,water,temp,duration,steps,id]=guides[index]
  all('[data-method]').forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  $('#recipe').innerHTML='<dl>'+['Molienda','Café',index===3?'Rendimiento':'Agua','Temperatura'].map((t,i)=>'<div><dt>'+t+'</dt><dd>'+[grind,dose,water,temp][i]+'</dd></div>').join('')+'</dl><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+link(product(id).url,'Ver en carta · '+product(id).name)
  reset()
 }
 all('[data-method]').forEach((b,i)=>b.onclick=()=>{if(i!==index){index=i;recipe()}})
 $('#start').onclick=()=>{
   if(interval){stop();$('#start').textContent='Continuar';return}
   if(!remaining)reset()
   until=Date.now()+remaining;$('#start').textContent='Pausar'
   interval=setInterval(()=>{
    remaining=Math.max(0,until-Date.now());paint()
    if(!remaining){stop();$('#start').textContent='Repetir';toast('¡Tu café está listo!')}
   },100)
 }
 $('#reset').onclick=reset;recipe()
}
const reveal=new IntersectionObserver(rows=>rows.forEach(r=>{if(r.isIntersecting){r.target.classList.remove('waiting');reveal.unobserve(r.target)}}))
if(!motion.matches)all('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)el.classList.add('waiting');reveal.observe(el)})
const photos=all('.scenePhoto,.sky,.stack,.sealArt')
function scrollUpdate(){
 header.classList.toggle('scrolled',scrollY>28)
 if(motion.matches)return
 photos.forEach(el=>{
  const b=el.getBoundingClientRect()
  if(b.top>innerHeight||b.bottom<0)return
  const f=(innerHeight-b.top)/(innerHeight+b.height)-.5
  el.style.setProperty('--shift',(f*18)+'%');el.style.setProperty('--tilt',(f*14)+'deg')
 })
}
addEventListener('scroll',scrollUpdate,{passive:true});scrollUpdate()

const beverages=n=>n+(n===1?" bebida":" bebidas")
let design=0
const form=$('#giftForm'),preview=$('#invitation')
function readGift(){
 const fields=new FormData(form)
 return {design,qty:Number(fields.get('quantity')),to:fields.get('recipient').trim(),from:fields.get('sender').trim(),note:fields.get('message').trim()}
}
function printGift(canvas,g){
 const ctx=canvas.getContext('2d')
 const ink=['#182443','#6d1715','#512510','#133b27'][g.design]
 const art=$('[data-design="'+g.design+'"] .giftArt>img')
 ctx.fillStyle='#fff8eb';ctx.fillRect(0,0,1200,1390)
 ctx.drawImage(art,0,0,1200,800)
 ctx.drawImage($('.word img'),58,62,112,112)
 ctx.fillStyle=g.design===0?'#fff8eb':ink
 ctx.font='900 52px Sans';ctx.fillText('Moon’s Coffee',192,136)
 ctx.fillStyle=ink
 ctx.font='500 28px Mono';ctx.fillText('PORTOLA DRIVE  /  ROCKFORD HILLS',65,871)
 ctx.font='800 36px Sans';ctx.textAlign='right';ctx.fillText(g.qty===1?'1 bebida':g.qty+' bebidas',1135,871)
 ctx.textAlign='left';ctx.fillRect(65,906,1070,2)
 ctx.font='800 61px Sans';ctx.fillText('Para '+(g.to||'ti'),65,993,1050)
 const note=(g.note||'La próxima ronda va por mi cuenta.').replace(/\s+/g,' ')
 function wrap(size){
   ctx.font='500 '+size+'px Sans'
   let rows=['']
   for(const word of note.split(' ')){
    let j=rows.length-1
    let potential=(rows[j]+' '+word).trim()
    if(ctx.measureText(potential).width<=1050)rows[j]=potential
    else{
     if(rows[j]){rows.push('');j++}
     for(const c of word){
       if(ctx.measureText(rows[j]+c).width>1050){rows.push('');j++}
       rows[j]+=c
     }
    }
   }
   return rows
 }
 let size=42,lines=wrap(size)
 while(lines.length>4&&size>20)lines=wrap(--size)
 lines.forEach((line,i)=>ctx.fillText(line,65,1064+i*46))
 ctx.font='700 36px Sans';ctx.fillText('De '+(g.from||'alguien que te invita'),65,1274,1050)
 ctx.font='400 25px Mono';ctx.fillText('INVITACIÓN PERSONAL  /  SIN SALDO PREPAGO',65,1349)
}
function renderWallet(){
 const list=$('#giftList')
 list.innerHTML=state.gifts?.length?state.gifts.map((g,i)=>'<article><img src="/assets/gift-'+Number(g.design)+'.webp" alt=""><div><b>Para '+esc(g.to)+'</b><p>'+beverages(g.qty)+(g.cloud?' · Supabase':' · Solo local')+' · '+(g.left?g.left+(g.left===1?' disponible':' disponibles'):'Agotada')+'</p></div><button class="under" data-open="'+i+'">Ver tarjeta</button><button data-remove="'+i+'">Quitar de aquí</button></article>').join(''):'<p>Crea una invitación o recupera una con su código.</p>'
}
async function showGift(g){
 if(!g.cloud){
   const stored=await invitation(g.id,'create',g)
   Object.assign(g,stored)
   save()
 }else{
   Object.assign(g,await invitation(g.id))
   save()
 }
 $('#giftCode').value=g.id
 $('#copyGift').textContent='Copiar código'
 $('#copyGift').onclick=async()=>{
   try{await navigator.clipboard.writeText(g.id);$('#copyGift').textContent='Código copiado'}
   catch{$('#giftCode').select()}
 }
 const c=document.createElement('canvas');c.width=1200;c.height=1390
 await Promise.all([document.fonts.ready,$('.word img').decode(),$('[data-design="'+g.design+'"] .giftArt>img').decode()])
 printGift(c,g)
 const data=c.toDataURL('image/png')
 $('#giftOutput').src=data;$('#downloadGift').href=data
 const share=$('#shareGift')
 share.hidden=true
 if(navigator.canShare&&navigator.share){
  const blob=await new Promise(res=>c.toBlob(res))
  const files=[new File([blob],'Moons-Coffee.png',{type:'image/png'})]
  if(navigator.canShare({files})){
    share.hidden=false
    share.onclick=()=>navigator.share({files}).catch(e=>{if(e.name!=='AbortError')share.textContent='Descarga la imagen para compartir'})
  }
 }
 $('#giftReady').showModal()
}
if(form){
 const updatePreview=()=>{
   $('#chars').textContent=form.elements.message.value.length+' / 140'
   const g=readGift(),art=$('[data-design="'+design+'"] .giftArt>img')
   if(art.naturalWidth&&$('.word img').naturalWidth)printGift(preview,g)
 }
 Promise.all([document.fonts.ready,$('.word img').decode(),...all('.artGrid .giftArt>img').map(img=>img.decode())]).then(updatePreview)
 all('[data-design]').forEach(b=>b.onclick=()=>{
   design=+b.dataset.design
   all('[data-design]').forEach(el=>el.setAttribute('aria-pressed',el===b))
   updatePreview()
   $('#personalizar').scrollIntoView({block:'start'})
 })
 form.oninput=e=>{e.target.setCustomValidity('');updatePreview()}
 form.onsubmit=async e=>{
   e.preventDefault()
   for(let field of [form.elements.recipient,form.elements.sender]){
     if(!field.value.trim()){field.setCustomValidity('Escribe un nombre.');field.reportValidity();return}
   }
   const g=readGift()
   state.gifts??=[]
   const btn=form.querySelector('button.pill')
   btn.disabled=true
   $('#giftStatus').textContent='Guardando…'
   try{
     const card=await invitation(crypto.randomUUID(),'create',{...g,left:g.qty})
     state.gifts.unshift(card)
     save()
     $('#giftStatus').textContent='Guardada en Supabase.'
     await showGift(card)
   }catch(err){$('#giftStatus').textContent=err.message}
   finally{btn.disabled=false}
 }
 $('#recoverGift').onsubmit=async e=>{
   e.preventDefault()
   const id=$('#recoverCode').value.trim().toLowerCase()
   const status=$('#recoverStatus')
   status.textContent='Buscando tarjeta…'
   try{
     const card=await invitation(id)
     state.gifts=[card,...(state.gifts||[]).filter(x=>x.id!==id)]
     save()
     $('#recoverCode').value=''
     status.textContent='Tarjeta recuperada.'
     await showGift(card)
   }catch(err){status.textContent=err.message}
 }
 $('#giftReady .dismiss').onclick=()=>$('#giftReady').close()
 $('#giftList').onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.open!=null){
     const card=state.gifts[+b.dataset.open]
     if(!card.cloud&&!b.dataset.upload){b.dataset.upload='1';b.textContent='Guardar en Supabase';return}
     showGift(card).catch(err=>toast(err.message))
   }
   if(b.dataset.remove!=null){
     if(!b.dataset.confirm){b.dataset.confirm=1;b.textContent='Confirmar';return}
     state.gifts.splice(+b.dataset.remove,1);save();toast('Tarjeta retirada de este navegador')
   }
 }
}

update()
if(form) for(const card of state.gifts||[]){
 if(card.cloud)invitation(card.id).then(fresh=>{
   if(card.left!==fresh.left && state.gifts.includes(card)){card.left=fresh.left;save()}
 }).catch(()=>{$('#recoverStatus').textContent='No se pudo actualizar el saldo. Vuelve a abrir la tarjeta.'})
}
