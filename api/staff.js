import {randomUUID} from 'node:crypto'
import {member,reserve,adjust,roster,listOrders,advance,durable} from '../server/ledger.js'
import {check,uuid,parse,endpoint} from '../server/http.js'

const cookie='__Host-moons-staff'
const denied='Acceso denegado. Revisa tu correo y tu clave.'
async function auth(data){
  const res=await fetch('https://gsjqjqrdvpkwfsdfuwmk.supabase.co/rest/v1/rpc/moon_staff',{
    method:'POST',headers:{apikey:'sb_publishable_nGQaUvqpmSvqe8-XbynSgA_BwkSaXfu','Content-Type':'application/json'},
    body:JSON.stringify(data),signal:AbortSignal.timeout(7000),redirect:'error'
  })
  check(res.ok,'No se pudo verificar el acceso.',503)
  return res.json()
}

export async function POST(request){
  let setCookie
  const response=await endpoint(async req=>{
    check(process.env.VERCEL_ENV!=='preview' && process.env.FLEECA_MODE?.trim()==='1' && durable,'Panel no disponible.',503)
    check(req.headers.get('origin')===new URL(req.url).origin,'Solicitud no permitida.',403)
    const {action,login,secret,id,stage,diff,operation}=parse(await req.text())||{}
    const token=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1)
    const set=(value,age)=>{setCookie=cookie+'='+value+'; Path=/; Max-Age='+age+'; HttpOnly; Secure; SameSite=Strict'}
    if(action==='logout'){
      set('',0)
      if(uuid(token))await auth({action,token})
      return {ok:true}
    }
    if(action==='login'){
      check(uuid(secret)&&typeof login==='string'&&login.length<=254,denied,401)
      const key=randomUUID()
      const email=await auth({action,token:key,login,secret})
      check(email,denied,401)
      set(key,28800)
      return {email}
    }
    const email=uuid(token)&&await auth({action:'check',token})
    check(email,denied,401)
    if(action==='members')return {email,members:await roster()}
    if(action==='recover'){
      check(uuid(id)&&await member(id),'Socio no encontrado.',404)
      const code=randomUUID()
      check(await reserve('club:reset:'+code,{id,by:email},600),'Inténtalo de nuevo.',503)
      return {code}
    }
    if(action==='stars'){
      check(uuid(id)&&uuid(operation)&&Number.isInteger(diff)&&((diff>0&&diff<=50)||[-4,-8,-12].includes(diff)))
      check(await adjust(id,diff,email,operation),'Saldo insuficiente o tarjeta no encontrada.',409)
      return {ok:true}
    }
    if(action==='list')return {email,orders:await listOrders()}
    const next={nuevo:'preparando',preparando:'listo',listo:'entregado'}
    check(action==='advance' && uuid(id) && typeof stage==='string' && Object.hasOwn(next,stage))
    check(await advance(id,stage,next[stage],email),'El pedido ha cambiado. Actualiza la lista.',409)
    return {ok:true}
  })(request)
  if(setCookie)response.headers.set('Set-Cookie',setCookie)
  return response
}
