// Clave pública de Supabase. Las tablas no permiten acceso directo.
const endpoint='https://gsjqjqrdvpkwfsdfuwmk.supabase.co/rest/v1/rpc/moon_invitation'
export async function invitation(code,action='read',payload={}) {
  if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(code)) throw Error('Revisa el código de tu tarjeta.')
  const res=await fetch(endpoint,{
    method:'POST',headers:{apikey:'sb_publishable_nGQaUvqpmSvqe8-XbynSgA_BwkSaXfu','Content-Type':'application/json'},
    body:JSON.stringify({code,action,payload}),signal:AbortSignal.timeout(12000)
  }).catch(()=>null)
  if(!res?.ok) throw Error('No se pudo conectar con Supabase. Inténtalo de nuevo.')
  const data=await res.json()
  if(!data) throw Error('No encontramos esa tarjeta. Revisa el código.')
  return {...data,id:code,cloud:true}
}
