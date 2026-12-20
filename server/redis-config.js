// Vercel puede añadir un prefijo personalizado al conectar un almacén.
export function redisConfig(env) {
  const names=Object.keys(env)
  const restKeys=names.filter(name=>/(^|_)(KV|UPSTASH_REDIS|REDIS)_REST_API_URL$/.test(name))
  const pairs=restKeys.map(name=>({
    name, url:env[name]?.trim(), token:env[name.replace(/_URL$/,'_TOKEN')]?.trim()
  })).filter(pair=>pair.url?.startsWith('https://') && pair.token)
  for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_API_URL','REDIS_REST_API_URL','STORAGE_KV_REST_API_URL']){
    const pair=pairs.find(pair=>pair.name===name)
    if(pair) return pair
  }
  // Upstash Direct usa REST_URL y REST_TOKEN, sin el sufijo API.
  const direct=names.filter(name=>/(^|_)(UPSTASH_REDIS|REDIS|KV)_REST_URL$/.test(name))
    .map(name=>({name,url:env[name]?.trim(),token:env[name.replace(/_URL$/,'_TOKEN')]?.trim()}))
    .filter(pair=>pair.url?.startsWith('https://') && pair.token)
  const upstash=direct.find(pair=>pair.name==='UPSTASH_REDIS_REST_URL')
  if(upstash) return upstash
  const rest=[...pairs,...direct]
  if(rest.length===1) return rest[0]
  const redisKeys=names.filter(name=>/(^|_)(REDIS|KV)_URL$/.test(name) && /^rediss?:\/\//.test(env[name]?.trim()))
  const native=['REDIS_URL','KV_URL','UPSTASH_REDIS_URL','STORAGE_REDIS_URL'].find(name=>redisKeys.includes(name))
  const selected=native || (redisKeys.length===1 && redisKeys[0])
  return selected ? {connection:env[selected].trim()} : {}
}
