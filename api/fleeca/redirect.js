import {uuid} from '../../server/http.js'

export function GET(request) {
  const id = new URL(request.url).searchParams.get('payment_id')
  return new Response(null, {status:303, headers:{
    Location:'/pago/' + (uuid(id) ? '?payment_id=' + id : ''),
    'Cache-Control':'no-store', 'Referrer-Policy':'no-referrer'
  }})
}

export const HEAD = GET
