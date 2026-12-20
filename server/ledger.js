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
  if(connection) {
    const db=await redis()
    return db.sendCommand([op,prefix+key,...args.map(String)])
  }
  if(!url) throw Error('Redis not configured')
  const response = await fetch(url, {
    method:'POST', headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json'},
    body:JSON.stringify([op, prefix + key, ...args]), redirect:'error',signal:AbortSignal.timeout(5000)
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
