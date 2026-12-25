import { createServer } from 'node:http'
import { readFile, realpath } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = await realpath(fileURLToPath(new URL('../dist/', import.meta.url)))
const port = Number(process.env.PORT || 3000)
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
}

const routes = new Map()
for (const path of ['staff','club','checkout','survey','fleeca/redirect','fleeca/callback','fleeca/status']) {
  routes.set('/api/'+path,await import('../api/'+path+'.js'))
}

createServer(async (req, res) => {
  const url = new URL(req.url,'http://'+req.headers.host)
  const route = routes.get(url.pathname)
  if (route) {
    if (!['GET','POST'].includes(req.method) || !route[req.method]) return res.writeHead(405).end()
    const chunks = []
    let length = 0
    for await (const chunk of req) {
      length += chunk.length
      if (length > 32768) return res.writeHead(413).end()
      chunks.push(chunk)
    }
    const result = await route[req.method](new Request(url,{method:req.method,headers:req.headers,
      body:req.method==='POST' ? Buffer.concat(chunks) : undefined}))
    return res.writeHead(result.status,Object.fromEntries(result.headers)).end(await result.text())
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const request = resolve(root, '.' + path)
    const file = await realpath(extname(request) ? request : resolve(request, 'index.html'))
    if (!file.startsWith(root + sep)) throw new Error('Ruta fuera del sitio')
    const body = await readFile(file)
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-store'
    }).end(req.method === 'HEAD' ? undefined : body)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Página no encontrada')
  }
}).listen(port, '127.0.0.1', () => console.log('Moon’s Coffee · http://127.0.0.1:' + port))
