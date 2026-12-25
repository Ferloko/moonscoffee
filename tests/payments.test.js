import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac,randomUUID} from 'node:crypto'
import {products} from '../dist/data.js'
import {price,breakdown} from '../dist/prices.js'
import {GET} from '../api/fleeca/redirect.js'

const key = randomUUID()
Object.assign(process.env, {FLEECA_API_KEY:key,FLEECA_MODE:'1',VERCEL_ENV:'test',FLEECA_BASE_URL:'https://banco-es.gta.world',
  KV_REST_API_URL:'https://kv.invalid',KV_REST_API_TOKEN:'test',RESEND_API_KEY:'test',
  RESEND_TO_EMAIL:'test@example.invalid',RESEND_FROM:'shop@example.invalid'})
const {POST:survey} = await import('../api/survey.js')
const {POST:start} = await import('../api/checkout.js')
const {POST:callback} = await import('../api/fleeca/callback.js')
const {POST:status} = await import('../api/fleeca/status.js')
const call = (fn,data,sig='') => fn(new Request('https://test.invalid',{method:'POST',body:JSON.stringify(data),headers:{
  'content-type':'application/json','x-fleeca-signature':sig}}))
const sign = data=>'sha256='+createHmac('sha256',key).update(JSON.stringify(data)).digest('hex')
const cart=[{id:'iced-coffee-latte',selection:{size:'Grande',milk:'Avena',foam:'Espuma fría'},q:2}]
const order={cart,method:'envio',address:'Casa 100',phone:'5551234',name:'Prueba Local',attempt:randomUUID(),live:true,amount:20}

test('precios en centavos, recargos e impuesto sobre la entrega',()=>{
  assert(products.every(p=>Number.isInteger(price(p)) && price(p)>0))
  assert.deepEqual(breakdown(cart,'envio'),{subtotal:1560,tax:163,shipping:299,total:2022,amount:20,adjustment:-22})
  assert.equal(breakdown(cart,'auto').amount,17)
  assert.equal(breakdown([{id:'cafe-latte',q:1,selection:{size:'Tall',milk:'Entera'}}],'local').subtotal,445)
})

test('el retorno del banco nunca acredita un pago ni redirige a terceros',()=>{
  const id=randomUUID()
  for (const [param,target] of [[id,'/pago/?payment_id='+id],['https://unsafe.invalid','/pago/']]) {
    const res = GET(new Request('https://test.invalid/?status=paid&payment_id='+param))
    assert.equal(res.status,303)
    assert.equal(res.headers.get('Location'),target)
  }
})

test('pedido manipulado, firma incorrecta y comprobante alterado',async()=>{
  for(const bad of [{cart:[]},{cart:[{id:'unknown',q:1}]},{cart:[{...cart[0],q:-1}]},
    {cart:[{...cart[0],selection:{size:'Short'}}]},{amount:1},{live:false},{address:''}])
    assert([400,409].includes((await call(start,{...order,...bad})).status))
  assert.equal((await call(callback,{},'sha256=00')).status,401)
  assert.equal((await call(status,{id:randomUUID(),amount:12,receipt:'fake'})).status,403)
})

test('banco y Redis simulados, reintentos, notificación única y rechazo',async t=>{
  const kv=new Map()
  let emails=0, charges=0, id, bankState='pending'
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    if(url==='https://kv.invalid'){
      const [cmd,k,v,...args]=JSON.parse(opts.body)
      let result=null
      if(cmd==='SET' && !(args.includes('NX') && kv.has(k))){kv.set(k,v);result='OK'}
      if(cmd==='GET')result=kv.get(k)??null
      if(cmd==='DEL')kv.delete(k)
      return Response.json({result})
    }
    if(url==='https://api.resend.com/emails'){
      emails++
      assert.equal(opts.headers['Idempotency-Key'],'moons-'+id)
      return Response.json({})
    }
    assert.equal(opts.headers.Authorization,'Bearer '+key)
    if (url.endsWith('/payment')) {
      const body=JSON.parse(opts.body)
      assert.equal(body.amount,20)
      assert.equal(body.mode,1)
      charges++
      id=randomUUID()
      return Response.json({payment_id:id,payment_link:'https://banco-es.gta.world/pay/'+id})
    }
    assert(url.endsWith('/payments/'+id))
    return Response.json({data:{payment_id:id,mode:'live',amount:20,status:bankState}})
  })
  const result=await (await call(start,order)).json()
  assert.equal(result.id,id)
  assert.deepEqual(await (await call(start,order)).json(),result)
  assert.equal(charges,1)
  assert.equal((await (await call(status,result)).json()).state,'pending')
  const response={id,amount:result.amount,receipt:result.receipt,productRating:5,serviceRating:4,comment:'Muy bueno'}
  assert.equal((await call(survey,response)).status,403)
  const payload={payment_id:id,amount:20,status:'payment_successful',mode:'live'}
  for(const diff of [{amount:19},{mode:'sandbox'}]){
    const bad={...payload,...diff}
    assert.equal((await call(callback,bad,sign(bad))).status,409)
  }
  assert.equal(emails,0)
  for(let i=0;i<2;i++)assert.equal((await call(callback,payload,sign(payload))).status,200)
  assert.equal((await (await call(status,result)).json()).state,'paid')
  assert.equal(emails,1)
  assert.equal((await call(survey,{...response,receipt:'invalid'})).status,403)
  for (const invalid of [{productRating:0},{serviceRating:6},{serviceRating:1.5},{comment:'a'.repeat(501)}]){
    assert.equal((await call(survey,{...response,...invalid})).status,400)
  }
  const first=await call(survey,response)
  assert.deepEqual(await first.json(),{submitted:true,duplicate:false})
  const secondSubmission=await call(survey,{...response,productRating:1})
  assert.deepEqual(await secondSubmission.json(),{submitted:true,duplicate:true})
  const saved=JSON.parse(kv.get('moons:live:survey:'+id))
  assert.equal(saved.productRating,5)
  assert.equal(saved.serviceRating,4)
  assert.equal(saved.code,result.code)
  assert.equal(saved.phone,undefined)
  bankState='payment_failed'
  const second=await (await call(start,{...order,attempt:randomUUID()})).json()
  assert.equal((await (await call(status,second)).json()).state,'failed')
  assert.equal(emails,1)
})

test('Club · importe fijo, alta solo con pago confirmado y saldo independiente del pedido',async t=>{
  const {POST:club}=await import('../api/club.js')
  const kv=new Map(),id=randomUUID()
  const input={method:'club',name:'Prueba Club',phone:'5551234',amount:500,live:true,attempt:randomUUID()}
  let activations=0
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(url==='https://kv.invalid'){
      const [cmd,k,v,...args]=JSON.parse(opts.body)
      let result=null
      if(cmd==='SET'&&!(args.includes('NX')&&kv.has(k))){kv.set(k,v);result='OK'}
      if(cmd==='GET')result=kv.get(k)??null
      if(cmd==='HSETNX'&&!kv.has(k+v)){kv.set(k+v,args[0]);activations++;result=1}
      if(cmd==='HGET')result=kv.get(k+v)??null
      return Response.json({result})
    }
    if(url.endsWith('/payment')){
      assert.deepEqual(JSON.parse(opts.body),{amount:500,mode:1,description:"Unirme al club Moon's"})
      return Response.json({payment_id:id,payment_link:'https://fleeca.gta.world/'+id})
    }
    assert(url.endsWith('/payments/'+id))
    return Response.json({mode:1,amount:500,status:'pending'})
  })
  assert.equal((await call(start,{...input,amount:1})).status,409)
  const pass=await (await call(start,input)).json()
  assert.equal(pass.id,id)
  assert.equal((await (await call(club,pass)).json()).state,'pending')
  const event={payment_id:id,mode:1,amount:500,status:'payment_successful'}
  assert.equal((await call(callback,event,'fake')).status,401)
  assert.equal(activations,0)
  for(let i=0;i<2;i++)assert.equal((await call(callback,event,sign(event))).status,200)
  assert.equal(activations,1)
  kv.delete('moons:live:order:'+id)
  // La credencial queda asociada al socio incluso si cambia el comercio.
  const {createHash}=await import('node:crypto')
  const recovered='b'.repeat(64)
  const access='moons:live:club:access:'+id
  assert.equal(JSON.parse(kv.get(access)),createHash('sha256').update(pass.receipt).digest('hex'))
  kv.set(access,JSON.stringify(createHash('sha256').update(recovered).digest('hex')))
  assert.equal((await call(club,pass)).status,403)
  pass.receipt=recovered
  assert.equal((await call(club,{...pass,receipt:'bad'})).status,403)
  assert.deepEqual(await (await call(club,pass)).json(),{state:'paid',code:pass.code,points:0,events:[]})
})
