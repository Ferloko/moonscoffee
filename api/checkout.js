import {endpoint,parse} from '../server/http.js'
import {config,start} from '../server/orders.js'

export const GET = endpoint(() => config)
export const POST = endpoint(async request => start(parse(await request.text())))
