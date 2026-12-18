import {endpoint} from '../../server/http.js'
import {callback} from '../../server/orders.js'

export const POST = endpoint(callback)

// Comprobación pública de la ruta. Solo los POST firmados procesan pagos.
export const GET = endpoint(() => ({service:'Moon’s Coffee · Fleeca V2',method:'POST'}))
export const HEAD = () => new Response(null,{status:200})
