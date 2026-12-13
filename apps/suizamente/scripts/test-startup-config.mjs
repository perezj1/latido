import assert from 'node:assert/strict'
import {createSuizamenteHandler} from '../server/suizamente/http.mjs'
/* global DOMException */
const oldUrl=process.env.SUPABASE_URL,oldKey=process.env.SUPABASE_ANON_KEY
process.env.SUPABASE_URL='https://fixture.invalid';process.env.SUPABASE_ANON_KEY='public-anon'
const request=async(handler,token='account-one')=>{
 const req={method:'GET',url:'/api/suizamente/config',headers:{host:'localhost',authorization:'Bearer '+token}}
 const res={setHeader(){},end(text){this.data=JSON.parse(text)}}
 await handler(req,res);return res
}
try{
 let calls=0,release
 const gate=new Promise(resolve=>{release=resolve})
 const handler=createSuizamenteHandler({fetchImpl:async(_url,options)=>{
  calls++;assert.equal(options.headers.Authorization,'Bearer public-anon','Public config never uses an account token')
  await gate;return Response.json({version:7,categorias:[],mapa:{},tienda:{}})
 }})
 const pending=[request(handler),request(handler,'account-two')];release()
 const results=await Promise.all(pending);assert.equal(calls,1);assert.ok(results.every(r=>r.data.version===7))
 assert.equal((await request(handler)).data.version,7);assert.equal(calls,1,'Warm entries reuse public config')
 for(const failure of ['timeout','db']){
  const fallback=createSuizamenteHandler({experienciaConfig:()=>({finales:true}),modosConfig:()=>({nuevaPartida:{activo:true}}),negociosConfig:()=>({gratis:true,cobroAutomatico:true}),fetchImpl:async()=>{
   if(failure==='timeout')throw new DOMException('Lost socket','TimeoutError')
   return Response.json({code:'57014'},{status:500})
  }})
  const response=await request(fallback)
  assert.equal(response.statusCode,200);assert.ok(response.data.categorias.length)
  assert.equal(response.data.experiencia.finales,true);assert.equal(response.data.modos.nuevaPartida.activo,true)
  assert.equal(response.data.negocios.cobroAutomatico,false)
 }
 let attempts=0
 const recover=createSuizamenteHandler({fetchImpl:async()=>++attempts===1?Response.json({code:'57014'},{status:500}):Response.json({version:9,mapa:{}})})
 await request(recover);assert.equal((await request(recover)).data.version,9,'Fallback never poisons the shared cache')
 console.log('PASS public configuration deduplication/cache, anonymous isolation, timeout/DB fallback, feature flags and recovery')
}finally{
 if(oldUrl===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=oldUrl
 if(oldKey===undefined)delete process.env.SUPABASE_ANON_KEY;else process.env.SUPABASE_ANON_KEY=oldKey
}
