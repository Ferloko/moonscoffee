// Admite los nombres oficiales y los prefijos personalizados de Vercel.
// Solo se utiliza una URL REST con el token de su misma integración.
export function redisConfig(env) {
  const names=Object.keys(env)
  const storageNames=names.filter(name=>/(^|_)(KV|UPSTASH|REDIS)(_|$)/i.test(name))
  const clean=name=>env[name]?.trim().replace(/^"([^"]+)"$/,'$1').trim()
  const rest=[]
  for(const name of names.filter(k=>/_REST(?:_API)?_URL$/i.test(k))){
    const url=clean(name)
    const token=clean(name.slice(0,-3)+'TOKEN')
    if(!url?.startsWith('https://') || !token) continue
    if(!storageNames.includes(name) && !/^https:\/\/[\w.-]+\.upstash\.io\/?$/i.test(url)) continue
    rest.push({name,url,token})
  }
  for(const key of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_API_URL','REDIS_REST_API_URL']){
    const pair=rest.find(item=>item.name.toUpperCase()===key)
    if(pair) return pair
  }
  if(rest.length===1) return rest[0]
  const native=names.filter(name=>(/_URL$/i.test(name)||storageNames.includes(name)) && /^rediss?:\/\//.test(clean(name)))
  for(const key of ['REDIS_URL','KV_URL','UPSTASH_REDIS_URL','STORAGE_REDIS_URL']){
    const name=native.find(n=>n.toUpperCase()===key)
    if(name) return {connection:clean(name)}
  }
  if(native.length===1) return {connection:clean(native[0])}
  if(native.length || rest.length) return {issue:'order_storage_ambiguous'}
  if(storageNames.length || names.some(n=>/_REST(?:_API)?_URL$/i.test(n) && clean(n)?.includes('.upstash.io'))) {
    return {issue:'order_storage_incomplete'}
  }
  return {}
}
