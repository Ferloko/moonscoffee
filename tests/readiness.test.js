import test from 'node:test'
import assert from 'node:assert/strict'
import {checkoutConfig} from '../server/readiness.js'

const env={FLEECA_MODE:'1',FLEECA_API_KEY:'example-merchant-key',VERCEL_ENV:'production'}
test('los pagos en producción requieren comercio, almacenamiento y un banco autorizado',()=>{
  assert.deepEqual(checkoutConfig(env,false).config.issues,['order_storage'])
  assert.deepEqual(checkoutConfig({...env,FLEECA_API_KEY:''},true).config.issues,['merchant'])
  assert.deepEqual(checkoutConfig({...env,FLEECA_BASE_URL:'https://example.invalid/api/v2'},true).config.issues,['bank_url'])
  assert.equal(checkoutConfig({...env,VERCEL_ENV:'preview'},true).config.ready,false)
  assert.deepEqual(checkoutConfig({...env,FLEECA_BASE_URL:' https://banco-es.gta.world/api/v2/ '},true),
    {base:'https://banco-es.gta.world',config:{live:true,ready:true}})
})

import {redisConfig} from '../server/redis-config.js'
test('admite Redis nativo y los pares REST con prefijo sin cruzar credenciales',()=>{
  const connection='rediss://example.invalid:6379'
  assert.deepEqual(redisConfig({REDIS_URL:connection}),{connection})
  assert.deepEqual(redisConfig({STORE_REDIS_URL:connection}),{connection})
  assert.deepEqual(redisConfig({A_REDIS_URL:connection,B_REDIS_URL:connection}),{})
  const env={KV_REST_API_URL:'https://first.invalid',UPSTASH_REDIS_REST_TOKEN:'second'}
  assert.deepEqual(redisConfig(env),{})
  assert.equal(redisConfig({...env,UPSTASH_REDIS_REST_URL:'https://second.invalid'}).token,'second')
  assert.equal(redisConfig({CAFE_KV_REST_API_URL:'https://coffee.invalid',CAFE_KV_REST_API_TOKEN:'coffee'}).token,'coffee')
})
