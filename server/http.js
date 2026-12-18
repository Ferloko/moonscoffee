export const uuid = id => typeof id === 'string' && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
export function check(ok, message = 'Datos no válidos.', status = 400) {
  if (!ok) throw Object.assign(new Error(message), {publicStatus: status})
}

export function endpoint(fn) {
  return async request => {
    const headers = {'Cache-Control':'private, no-store'}
    try {
      if (request.method === 'POST') {
        check(Number(request.headers.get('content-length')) <= 32768, 'Solicitud demasiado grande.', 413)
        check(request.headers.get('content-type')?.split(';')[0] === 'application/json', 'Se requiere JSON.', 415)
      }
      return Response.json(await fn(request), {headers})
    } catch (err) {
      return Response.json({error:err.publicStatus ? err.message : 'No pudimos contactar con el servicio. Inténtalo más tarde.'},
        {status:err.publicStatus || 502, headers})
    }
  }
}
export function parse(raw) {
  check(raw.length <= 32768, 'Solicitud demasiado grande.', 413)
  try { return JSON.parse(raw) } catch { check(false, 'JSON no válido.') }
}
