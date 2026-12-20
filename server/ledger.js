// El libro de pedidos se comparte entre las funciones de Vercel.
// Mantener la URL y el token de cada integración juntos.
const [url,token] = ['KV','UPSTASH_REDIS','STORAGE_KV','STORAGE_UPSTASH_REDIS']
  .map(name=>[process.env[name+'_REST_API_URL']?.trim(),process.env[name+'_REST_API_TOKEN']?.trim()])
  .find(([url,token])=>url?.startsWith('https://') && token) || []
export const durable = Boolean(url && token)
const prefix = 'moons:' + (process.env.FLEECA_MODE?.trim() === '1' ? 'live:' : 'test:')
const retention = 30 * 86400
async function command(op, key, ...args) {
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
