const key='moon-pass'
const $=s=>document.querySelector(s)
async function post(route,body){
 const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(18000)})
 const data=await r.json()
 if(!r.ok)throw Object.assign(Error(data.error||'No se pudo comprobar el pago.'),{status:r.status})
 return data
}
export function init({setCard,bind}){
 let pass,timer,revision=0
 try{pass=JSON.parse(localStorage.getItem(key))}catch{}
 if(!$('#join')){
  if(pass&&!pass.pending)post('club',pass).then(c=>{if(c.state==='paid')setCard(c)}).catch(()=>{})
  return
 }
 $('#join').insertAdjacentHTML('afterend','<div id="clubInfo" role="status"></div>')
 const info=$('#clubInfo')
 const modal=document.createElement('dialog')
 modal.id='enroll'
 modal.setAttribute('aria-label','Moon’s Club')
 document.body.append(modal)
 function show(html){
  modal.innerHTML='<div class="row"><b>★ MOON’S CLUB</b><button type="button">Cerrar ×</button></div>'+html
  modal.querySelector('button').onclick=()=>modal.close()
  modal.showModal()
 }
 function recovery(){
  show('<h2>Tu clave privada</h2><p>Guárdala para consultar tu saldo en otro navegador. En tienda muestra solo el código CL.</p><input readonly aria-label="Clave privada"><p><button class="under">Copiar clave</button></p>')
  const input=modal.querySelector('input')
  input.value=pass.id+'.'+pass.receipt
  modal.querySelector('.under').onclick=async e=>{
   input.select()
   try{await navigator.clipboard.writeText(input.value);e.target.textContent='Copiada'}catch{e.target.textContent='Seleccionada · copia el texto'}
  }
 }
 function remember(data){
  localStorage.setItem(key,JSON.stringify(data))
  pass=data
 }
 function open(recoverOnly=false){
  if(pass&&!recoverOnly)return check()
  show(`<h2>Únete al Club</h2><p>Unirme al club Moon's · Pago único de <b>$500</b> con Fleeca. El equipo usará estos datos para localizar tu tarjeta en tienda.</p>
  <form><label>Nombre y apellido del personaje<input required minlength="2" maxlength="65" name="name" autocomplete="off"></label>
  <label>Teléfono del personaje<input required type="tel" maxlength="22" name="phone" autocomplete="off"></label>
  <button class="payButton">Continuar a Fleeca · $500 →</button><output></output></form>
  <details><summary>Ya soy socio · Recuperar tarjeta</summary><form><input required aria-label="Clave privada" placeholder="Clave privada o código del equipo"><button class="payButton">Recuperar</button><output></output></form></details>`)
  const [form,restore]=modal.querySelectorAll('form')
  if(recoverOnly){
   form.hidden=true
   modal.querySelector('h2').textContent='Recuperar tarjeta'
   modal.querySelector('p').textContent='Introduce tu clave privada o pide al equipo un código de un solo uso. Tu saldo se mantiene y no se realiza ningún cobro.'
   modal.querySelector('details').open=true
   restore.querySelector('input').focus()
  }
  let attempt=crypto.randomUUID()
  form.oninput=()=>{attempt=crypto.randomUUID()}
  form.onsubmit=async e=>{
   e.preventDefault()
   const btn=form.querySelector('button')
   btn.disabled=true
   try{
    if(localStorage.getItem(key))throw Error('Actualiza la página para consultar tu tarjeta.')
    localStorage.setItem('moon-pass-test','1');localStorage.removeItem('moon-pass-test')
    const {id,receipt,url}=await post('checkout',{...Object.fromEntries(new FormData(form)),method:'club',amount:500,live:true,attempt})
    remember({id,receipt,url,pending:true})
    location.assign(url)
   }catch(err){form.querySelector('output').textContent=err.message;btn.disabled=false}
  }
  restore.onsubmit=async e=>{
   e.preventDefault()
   const value=restore.querySelector('input').value.trim()
   const btn=restore.querySelector('button')
   btn.disabled=true
   try{
    localStorage.setItem('moon-pass-test','1');localStorage.removeItem('moon-pass-test')
    if(value.includes('.')){
     const [id,receipt]=value.split('.')
     const c=await post('club',{id,receipt})
     if(c.state!=='paid')throw Error('Pago sin confirmar.')
     remember({id,receipt})
    }else{
     const data=await post('club',{code:value})
     remember({id:data.id,receipt:data.receipt})
    }
    modal.close();await check()
    if(!value.includes('.')&&$('#recoverKey'))recovery()
   }catch(err){restore.querySelector('output').textContent=err.message}
   finally{btn.disabled=false}
  }
 }
 function action(label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;info.append(b)
 }
 async function check(){
  if(!pass)return
  const current=++revision
  clearTimeout(timer)
  $('#join').hidden=true
  info.textContent='Consultando tu tarjeta…'
  try{
   const c=await post('club',{id:pass.id,receipt:pass.receipt})
   if(current!==revision)return
   if(c.state==='paid'){
    const fresh=pass.pending
    remember({id:pass.id,receipt:pass.receipt})
    setCard(c)
    $('#join').hidden=false
    info.textContent=fresh?'¡Pago confirmado! Guarda tu clave privada. ':'Tarjeta activa · '
    action('Actualizar saldo',check)
   }else if(c.state==='failed'){
    localStorage.removeItem(key);pass=null
    $('#join').hidden=false
    info.textContent='Pago rechazado. Puedes intentarlo de nuevo.'
   }else{
    info.textContent='Pago pendiente de confirmación. '
    action('Revisar pago',check)
    if(pass.url&&/^https:\/\/(fleeca|banco-es|banking)\.gta\.world\//.test(pass.url))action('Volver a Fleeca',()=>location.assign(pass.url))
    timer=setTimeout(check,16000)
   }
  }catch(err){
   if(current!==revision)return
   info.textContent=err.message+' '
   if([403,404].includes(err.status)){
    info.textContent='No pudimos validar tu tarjeta anterior. Si ya pagaste, pide un código al equipo para recuperar tu saldo. '
    action('Recuperar tarjeta',()=>open(true))
    action('No completé el pago',()=>{
     if(!confirm('Comprueba antes tu cuenta de Fleeca. Si ya pagaste $500, cancela y recupera tu tarjeta. ¿Desvincular el intento anterior de este navegador?'))return
     localStorage.removeItem(key)
     location.reload()
    })
    return
   }
   action('Reintentar',check)
  }
 }
 bind(open,recovery)
 check()
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 addEventListener('storage',e=>{if(e.key===key)location.reload()})
}
