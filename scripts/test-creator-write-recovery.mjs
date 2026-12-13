import assert from 'node:assert/strict'
import {supabase} from '../src/lib/supabase.js'
import {refreshCreatorDirectory,saveCreatorContent,getCreatorForUser,setCreatorContentStatus,removeCreatorContent} from '../src/lib/creators.js'
const user='10000000-0000-4000-8000-000000000001',originalFrom=supabase.from,originalRpc=supabase.rpc
let brokenRead=false,brokenWrite=false,writes=0,readGate=null
const creator={id:'creator',owner_id:user,name:'Prueba',slug:'prueba',handle:'@prueba',status:'published',active:true,featured_content_ids:[]}
let rows=[]
supabase.rpc=async()=>({data:[],error:null})
supabase.from=table=>{
 let method='read',payload,filters={}
 const query={
  select(){return query},order(){return query},eq(k,v){filters[k]=v;return query},single(){return query},
  insert(value){method='insert';payload=value;return query},update(value){method='update';payload=value;return query},delete(){method='delete';return query},
  then(resolve,reject){return Promise.resolve().then(async()=>{
   if(method==='read'){
    const snapshot=brokenRead?{error:{message:'directory timeout'}}:{data:table==='creator_profiles'?[creator]:table==='creator_contents'?[...rows]:[],error:null}
    if(readGate)await readGate
    return snapshot
   }
   if(brokenWrite)return {error:{message:'write rejected'}}
   if(table==='creator_profiles')return {error:{message:'featured selection timeout'}}
   writes++
   if(method==='insert'){const data={...payload,id:'saved-'+writes};rows.push(data);return {data,error:null}}
   if(method==='update')rows=rows.map(row=>row.id===filters.id?{...row,...payload}:row)
   if(method==='delete')rows=rows.filter(row=>row.id!==filters.id)
   return {error:null}
  }).then(resolve,reject)},
 };return query
}
try{
 await refreshCreatorDirectory(user,{force:true});brokenRead=true
 const content=await saveCreatorContent(user,{url:'https://example.com/video',title:'Contenido de prueba',summary:'Texto de prueba',topic:'trabajo'})
 assert.equal(writes,1);assert.equal(content.id,'saved-1')
 await new Promise(resolve=>setTimeout(resolve,0))
 assert.equal(getCreatorForUser(user).contents[0].id,content.id,'Committed content survives failed directory reload')
 await setCreatorContentStatus(user,content.id,'draft')
 assert.equal(getCreatorForUser(user).contents[0].status,'draft')
 await removeCreatorContent(user,content.id)
 assert.equal(getCreatorForUser(user).contents.length,0)
 await new Promise(resolve=>setTimeout(resolve,0))
 brokenRead=false
 let release
 readGate=new Promise(resolve=>{release=resolve})
 const older=refreshCreatorDirectory(user,{force:true})
 await new Promise(resolve=>setTimeout(resolve,0))
 const saved=await saveCreatorContent(user,{url:'https://example.com/concurrent'})
 brokenRead=true;readGate=null;release();await older
 await new Promise(resolve=>setTimeout(resolve,0))
 assert.ok(getCreatorForUser(user).contents.some(row=>row.id===saved.id),'An older in-flight directory read never erases a confirmed publication')
 const beforeFailure=getCreatorForUser(user).contents.length
 brokenWrite=true
 await assert.rejects(saveCreatorContent(user,{url:'https://example.com/fail'}),e=>e.message==='write rejected')
 assert.equal(getCreatorForUser(user).contents.length,beforeFailure,'Failed writes are never shown as saved')
 console.log('PASS confirmed publication/status/deletion survive secondary failures; failed primary writes still reject')
}finally{await new Promise(resolve=>setTimeout(resolve,10));supabase.from=originalFrom;supabase.rpc=originalRpc}
