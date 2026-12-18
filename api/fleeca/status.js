import {endpoint,parse} from '../../server/http.js'
import {status} from '../../server/orders.js'

export const POST = endpoint(async request => status(parse(await request.text())))
