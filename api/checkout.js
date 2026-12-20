import {storageReady} from '../server/ledger.js'
import {endpoint,parse} from '../server/http.js'
import {config,start} from '../server/orders.js'

export const GET = endpoint(async () => {
  if(config.ready && config.live && !await storageReady()) {
    return {live:true,ready:false,issues:['order_storage_connection']}
  }
  return config
})
export const POST = endpoint(async request => start(parse(await request.text())))
