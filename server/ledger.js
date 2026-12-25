import {createClient} from '@redis/client'
import {redisConfig} from './redis-config.js'

const {url,token,connection,issue} = redisConfig(process.env)
export const storageIssue=issue
export const durable = Boolean(connection || (url && token))
let client,connecting
async function redis() {
  if(client?.isReady) return client
  if(!connecting) {
    client=createClient({url:connection, socket:{connectTimeout:4500,reconnectStrategy:false},
      disableOfflineQueue:true,commandOptions:{timeout:5000}})
    client.on('error',()=>console.error('Redis connection unavailable'))
    connecting=client.connect().finally(()=>{connecting=undefined})
  }
  return connecting
}

const prefix = 'moons:' + (process.env.FLEECA_MODE?.trim() === '1' ? 'live:' : 'test:')
const retention = 30 * 86400
async function command(op, key, ...args) {
  return send([op,prefix+key,...args])
}
async function send(parts){
  if(connection) {
    const db=await redis()
    return db.sendCommand(parts.map(String))
  }
  if(!url) throw Error('Redis not configured')
  const response = await fetch(url, {
    method:'POST', headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json'},
    body:JSON.stringify(parts), redirect:'error',signal:AbortSignal.timeout(5000)
  })
  if (!response.ok) throw Error('Redis unavailable')
  const data = await response.json()
  if (data.error) throw Error('Redis command failed')
  return data.result
}
export const read = async key => JSON.parse(await command('GET', key))
export const put = (key, data) => command('SET', key, JSON.stringify(data), 'EX', retention)
export const reserve = (key, data, ttl=retention) => command('SET', key, JSON.stringify(data), 'EX', ttl, 'NX')
export const release = key => command('DEL', key)

// Confirmar lectura y escritura sin tocar pedidos ni consumir solicitudes a Fleeca.
let validUntil=0,probe
export async function storageReady(){
  if(!durable) return false
  if(Date.now()<validUntil) return true
  if(!probe) probe=(async()=>{
    try {
      await reserve('health',1,60)
      if(await read('health')!==1) return false
      validUntil=Date.now()+30000
      return true
    } catch {
      return false
    }
  })().finally(()=>{probe=undefined})
  return probe
}

// Incluye también pedidos anteriores a la instalación del panel.
export async function listOrders(){
  const ids=new Set()
  let cursor='0'
  do {
    const [next,keys]=await send(['SCAN',cursor,'MATCH',prefix+'order:*','COUNT',500])
    for(const name of keys) ids.add(name.slice(prefix.length+6))
    cursor=String(next)
  } while(cursor!=='0')
  const fields=['order','paid','failed','stage','survey']
  const orders=[],all=[...ids]
  for(let i=0;i<all.length;i+=80){
    const keys=all.slice(i,i+80).flatMap(id=>fields.map(key=>prefix+key+':'+id))
    const data=await send(['MGET',...keys])
    for(let j=0;j<data.length;j+=fields.length){
      const [row,paid,failed,stage,survey]=data.slice(j,j+fields.length).map(v=>JSON.parse(v))
      if(!row || row.method==="club" || row.mode!==1) continue
      orders.push({...row,paid,survey,stage:paid?stage?.value||'nuevo':failed?'rechazado':'pendiente'})
    }
  }
  return orders.sort((a,b)=>b.created.localeCompare(a.created))
}

export async function advance(id,previous,value,by){
  const script=`if redis.call('exists',KEYS[1])==0 then return 0 end
    local ttl=redis.call('ttl',KEYS[2])
    if ttl<1 then return 0 end
    local current=redis.call('get',KEYS[3])
    if (current and cjson.decode(current).value or 'nuevo')~=ARGV[1] then return 0 end
    redis.call('set',KEYS[3],ARGV[2],'EX',ttl)
    return 1`
  return send(['EVAL',script,3,prefix+'paid:'+id,prefix+'order:'+id,prefix+'stage:'+id,
    previous,JSON.stringify({value,by,time:new Date().toISOString()})])
}

// El registro del Club no caduca con el historial de pedidos.
const members=prefix+'club:members'
export async function enroll({id,name,phone,code}){
  await send(['HSETNX',members,id,JSON.stringify({id,name,phone,code,joined:new Date().toISOString(),points:0,events:[]})])
}
export async function member(id){
  return JSON.parse(await send(['HGET',members,id]))
}
export async function roster(){
  return (await send(['HVALS',members])).map(s=>JSON.parse(s)).sort((a,b)=>b.joined.localeCompare(a.joined))
}
export async function adjust(id,diff,by,operation){
  // Reintentos y canjes simultáneos no deben duplicar un movimiento.
  const script=`local raw=redis.call('hget',KEYS[1],ARGV[1])
    if not raw then return 0 end
    if redis.call('hexists',KEYS[2],ARGV[2])==1 then return 1 end
    local m=cjson.decode(raw)
    local e=cjson.decode(ARGV[3])
    m.points=m.points+e.diff
    if m.points<0 then return 0 end
    table.insert(m.events,1,e)
    if #m.events>10 then table.remove(m.events) end
    redis.call('hset',KEYS[1],ARGV[1],cjson.encode(m))
    redis.call('hset',KEYS[2],ARGV[2],ARGV[3])
    return 1`
  return send(['EVAL',script,2,members,prefix+'club:events:'+id,id,operation,JSON.stringify({by,time:Date.now(),diff})])
}

// Credenciales independientes de la clave de cobros, solo para altas confirmadas.
export const clubAccess=id=>read('club:access:'+id)
export const saveAccess=(id,hash)=>command('SET','club:access:'+id,JSON.stringify(hash),'NX')
export async function exchangeCode(code,hash){
  const script=`local value=redis.call('get',KEYS[1])
    if not value then return false end
    local id=cjson.decode(value).id
    if redis.call('hexists',KEYS[2],id)==0 then return false end
    redis.call('set',ARGV[1]..id,ARGV[2])
    redis.call('del',KEYS[1])
    return id`
  return send(['EVAL',script,2,prefix+'club:reset:'+code,members,prefix+'club:access:',JSON.stringify(hash)])
}
