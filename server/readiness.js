// Solo códigos de estado públicos. Ningún valor privado sale del servidor.
export function checkoutConfig(env,durable,storageIssue) {
  const live=env.FLEECA_MODE?.trim()==='1'
  const hosts=['https://banco-es.gta.world','https://banking.gta.world']
  const base=(env.FLEECA_BASE_URL?.trim() || hosts[0]).replace(/\/+$/,'').replace(/\/api(?:\/v2)?$/,'')
  const issues=[]
  if(!env.FLEECA_API_KEY?.trim()) issues.push('merchant')
  if(!hosts.includes(base)) issues.push('bank_url')
  if(live && !durable) issues.push(storageIssue || 'order_storage')
  if(live && env.VERCEL_ENV==='preview') issues.push('preview')
  return {base,config:{live,ready:!issues.length,...(issues.length?{issues}:{})}}
}
