import {product} from '../data.js'
const $=s=>document.getElementById(s)
const stages={nuevo:'Nuevo',preparando:'En preparación',listo:'Listo',entregado:'Entregado',pendiente:'Pago pendiente',rechazado:'Pago rechazado'}
const next={nuevo:'Preparar',preparando:'Marcar listo',listo:'Entregar'}
const methods={local:'En barra',auto:'En coche',envio:'A domicilio'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let members=[]
let rows=[],page='orders',revision=0,busy=false
async function api(action,params={}){
 const res=await fetch('/api/staff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params}),signal:AbortSignal.timeout(20000)})
 const data=await res.json()
 if(res.status===401)clear()
 if(!res.ok)throw Error(data.error||'No se pudo conectar.')
 return data
}
function clear(){
 revision++
 rows=[]
 members=[]
 $('list').replaceChildren()
 $('stats').replaceChildren()
 $('user').textContent=''
 $('dashboard').hidden=true
 $('gate').hidden=false
 $('login').reset()
 $('search').value=''
}
function tab(name){
 const changed=(page==='members')!==(name==='members')
 page=name
 const club=name==='members'
 for(const id of ['method','stats','period','views'])$(id).hidden=club
 $('search').placeholder=club?'Nombre, teléfono o código de socio':'Buscar pedido o cliente'
 $('search').setAttribute('aria-label',$('search').placeholder)
 if(changed){$('search').value='';if(!$('dashboard').hidden)load()}
 document.querySelectorAll('nav button').forEach(b=>{
  const selected=b.dataset.page===page
  b.setAttribute('aria-pressed',selected)
  if(selected)$('title').textContent=b.textContent
 })
 $('status').hidden=club||page==='reviews'
 $('status').innerHTML='<option value="">Todos los estados</option>'+Object.entries(stages).filter(([s])=>page!=='orders'||next[s]).map(([s,t])=>'<option value="'+s+'">'+t+'</option>').join('')
 render()
}
function render(){
 if(page==='members')return renderMembers()
 const active=rows.filter(o=>next[o.stage])
 const paid=rows.filter(o=>o.paid)
 const today=paid.filter(o=>new Date(o.paid).toDateString()===new Date().toDateString())
 const reviews=rows.filter(o=>o.survey)
 const cards=[['En curso',active.length],['Listos',active.filter(o=>o.stage==='listo').length],['Pagados hoy',today.length],['Ventas de hoy','$'+today.reduce((a,o)=>a+o.amount,0)]]
 $('stats').innerHTML=cards.map(([label,n])=>'<div>'+label+'<strong>'+n+'</strong></div>').join('')
 const q=$('search').value.trim().toLowerCase()
 const selected=(page==='orders'?active:page==='reviews'?reviews:rows).filter(o=>
  (!$('status').value||o.stage===$('status').value)&&(!$('method').value||o.method===$('method').value)&&
  [o.name,o.code,o.phone,...o.items.map(i=>i.name)].join(' ').toLowerCase().includes(q))
 $('count').textContent=selected.length===1?'1 pedido':selected.length+' pedidos'
 if(page==='orders')selected.reverse()
 const open=new Set([...document.querySelectorAll('details[open]')].map(el=>el.dataset.code))
 $('list').innerHTML=selected.map(o=>{
   const s=o.survey
   const items=o.items.map(i=>{
     const p=product(i.id)
     return `<li>${p?'<img src="/assets/pedido/'+p.refs[0]+'.webp" alt="">':''}<div><b>${i.q} × ${esc(i.name)}</b><p>${esc(Object.values(i.selection||{}).join(' · '))}</p>${i.note?'<strong>'+esc(i.note)+'</strong>':''}</div></li>`
   }).join('')
   return `<article><div class="row"><b>${esc(o.code)}</b><span class="${o.stage}">${stages[o.stage]}</span></div>
   <p>${new Date(o.created).toLocaleString('es',{dateStyle:'short',timeStyle:'short'})} · ${methods[o.method]}</p>
   <h3>${esc(o.name)}</h3>
   ${page==='reviews'?'':`<ul>${items}</ul><details data-code="${esc(o.code)}" ${open.has(o.code)?'open':''}><summary>Contacto y entrega</summary>${esc(o.phone)}<br>${esc(o.address)}</details>`}
   ${s?`<div class="rating">Producto ★ ${Number(s.productRating)}/5 · Servicio ★ ${Number(s.serviceRating)}/5<p>${esc(s.comment)}</p></div>`:''}
   <div class="row"><strong>$${o.amount}</strong>${o.paid&&next[o.stage]&&page!=='reviews'?'<button data-id="'+esc(o.id)+'">'+next[o.stage]+' →</button>':o.paid?'Pagado':'Sin cobrar'}</div></article>`
 }).join('')||'<div class="empty"><img src="/assets/moon.png" alt=""><h3>'+(q||$('status').value||$('method').value?'Sin coincidencias':page==='orders'?'Todo al día':page==='reviews'?'Aún no hay encuestas':'Sin pedidos registrados')+'</h3><p>'+(q||$('status').value||$('method').value?'Prueba con otros filtros.':page==='orders'?'Los nuevos pedidos pagados aparecerán aquí.':'Se muestran los últimos 30 días.')+'</p></div>'
}
async function load(){
 const current=++revision
 try{
   const data=await api(page==='members'?'members':'list')
   if(current!==revision)return
   if(data.members)members=data.members
   else rows=data.orders
   $('gate').hidden=true
   $('dashboard').hidden=false
   $('user').textContent=data.email
   $('notice').textContent=''
   $('updated').textContent='Actualizado '+new Date().toLocaleTimeString('es')
   render()
 }catch(e){
   if(current===revision)$( $('dashboard').hidden?'error':'notice').textContent='Sin actualizar. '+e.message
 }
}
$('login').onsubmit=async e=>{
 e.preventDefault()
 const form=e.target,btn=form.querySelector('button')
 btn.disabled=true
 $('error').textContent=''
 try{
  await api('login',{login:form.elements.email.value.trim(),secret:form.elements.secret.value.trim()})
  form.reset()
  tab('orders')
  await load()
 }catch(e){$('error').textContent=e.message}
 finally{btn.disabled=false}
}
$('exit').onclick=async()=>{
 clear()
 try{await api('logout')}catch{$('error').textContent='No se pudo confirmar el cierre. Cierra el navegador y borra las cookies del sitio.'}
}
$('list').onclick=async e=>{
 const recovery=e.target.dataset.recover
 if(recovery&&page==='members'&&!busy){
  const m=members.find(m=>m.id===recovery)
  if(!m||!confirm('¿Verificaste la identidad de '+m.name+' y su tarjeta '+m.code+'? Al usar el código se sustituirá la clave privada anterior.'))return
  busy=true
  try{
   const {code}=await api('recover',{id:m.id})
   if(page==='members'&&!$('dashboard').hidden)prompt('Entrega solo al titular. Código de un uso válido durante 10 minutos. Copia el código:',code)
  }catch(err){$('notice').textContent=err.message}
  finally{busy=false}
  return
 }
 const id=e.target.dataset.id
 if(!id||busy)return
 const row=rows.find(o=>o.id===id)
 if(!row||!next[row.stage])return
 if(row.stage==='listo'&&!confirm('¿Confirmar la entrega de '+row.code+'?'))return
 busy=true
 e.target.disabled=true
 try{await api('advance',{id,stage:row.stage});await load()}
 catch(err){$('notice').textContent=err.message;e.target.disabled=false}
 finally{busy=false}
}
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>tab(b.dataset.page)
for(const id of ['method','status','search'])$(id).oninput=render
$('refresh').onclick=load
setInterval(()=>{if(!document.hidden&&!$('dashboard').hidden&&!busy&&!$('list').contains(document.activeElement))load()},30000)
addEventListener('pageshow',e=>{if(e.persisted){clear();load()}})
tab('orders')
load()

function view(mode){
 $('list').classList.toggle('lines',mode==='lines')
 for(const id of ['cards','lines'])$(id).setAttribute('aria-pressed',id===mode)
}
for(const id of ['cards','lines'])$(id).onclick=()=>{
 view(id)
 try{localStorage.setItem('moons.staff.view',id)}catch{}
}
try{if(localStorage.getItem('moons.staff.view')==='lines')view('lines')}catch{}

function renderMembers(){
 const q=$('search').value.toLowerCase().trim()
 const found=members.filter(m=>[m.name,m.phone,m.code].join(' ').toLowerCase().includes(q))
 $('count').textContent=found.length===1?'1 socio':found.length+' socios'
 const expanded=new Set([...$('list').querySelectorAll('details[open]')].map(d=>d.dataset.code))
 $('list').innerHTML=found.map(m=>`<article class="member">
 <div class="row"><b>${esc(m.code)}</b><span>${m.points} ★</span></div>
 <h3>${esc(m.name)}</h3><p>${esc(m.phone)} · Alta ${new Date(m.joined).toLocaleDateString('es')} · $500</p>
 <details data-code="${esc(m.code)}" ${expanded.has(m.code)?'open':''}><summary>Últimos movimientos</summary>
 ${m.events.map(e=>'<p>'+new Date(e.time).toLocaleString('es')+' · '+esc(e.by)+' · '+(e.diff>0?'+':'')+e.diff+' ★</p>').join('')||'Sin movimientos'}</details>
 <button type="button" data-recover="${esc(m.id)}">Recuperar acceso</button>
 <form data-member="${esc(m.id)}">
 <label>Estrellas por compra<input type="number" name="qty" min="1" max="50" value="1" required></label>
 <button>Sumar ★</button>
 <select aria-label="Canjear premio" name="prize"><option value="">Elegir premio</option>${['Panadería','Bebida','Bebida y postre'].map((t,i)=>'<option value="'+(i+1)*4+'" '+(m.points<(i+1)*4?'disabled':'')+'>'+t+' · '+(i+1)*4+' ★</option>').join('')}</select>
 <button name="redeem" formnovalidate>Canjear</button></form></article>`).join('')||'<div class="empty">No hay socios que mostrar.</div>'
}
$('list').onsubmit=async e=>{
 e.preventDefault()
 if(busy||page!=='members')return
 const f=e.target,id=f.dataset.member,m=members.find(m=>m.id===id)
 const diff=e.submitter?.name==='redeem'?-Number(f.elements.prize.value):Number(f.elements.qty.value)
 if(!diff){$('notice').textContent='Elige un premio para canjear.';return}
 if(!confirm((diff>0?'Sumar ':'Canjear ')+Math.abs(diff)+' ★ · '+m.name+' · '+m.code+'\nSaldo resultante: '+(m.points+diff)+' ★'))return
 busy=true
 const key='stars:'+id+':'+diff
 try{
  const operation=sessionStorage.getItem(key)||crypto.randomUUID()
  sessionStorage.setItem(key,operation)
  await api('stars',{id,diff,operation})
  sessionStorage.removeItem(key)
  await load()
 }catch(err){$('notice').textContent=err.message}
 finally{busy=false}
}
