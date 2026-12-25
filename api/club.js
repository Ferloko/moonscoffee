import {endpoint,parse} from '../server/http.js'
import {clubStatus} from '../server/orders.js'
export const POST=endpoint(async req=>clubStatus(parse(await req.text())))
