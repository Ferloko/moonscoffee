// El libro de pedidos se comparte entre las funciones de Vercel.
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
export const durable = Boolean(url && token)
const prefix = 'moons:' + (process.env.FLEECA_MODE === '1' ? 'live:' : 'test:')
const retention = 30 * 86400
async function command(op, key, ...args) {
  const response = await fetch(url, {
    method:'POST', headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json'},
    body:JSON.stringify([op, prefix + key, ...args]), signal:AbortSignal.timeout(5000)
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
