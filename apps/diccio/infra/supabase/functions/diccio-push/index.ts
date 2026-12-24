import {createClient} from 'npm:@supabase/supabase-js@2.103.2';
import push from 'npm:web-push@3.6.7';
import {dueAlerts,words,notificationIcon} from './catalog.js';
const env=(name:string)=>Deno.env.get(name)!;
const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false,autoRefreshToken:false}});
const publicKey=env('DICCIO_PUBLIC_KEY');
const vapidDetails={subject:'https://diccio.latido.ch',publicKey,privateKey:env('DICCIO_PRIVATE_KEY')};
const table=()=>db.from('diccio_push');
const headers={'Access-Control-Allow-Origin':'https://diccio.latido.ch','Access-Control-Allow-Headers':'content-type, authorization, apikey, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});

function allowed(sub){
 const url=new URL(sub.endpoint);
 return url.protocol==='https:'&&!url.port&&!url.username&&!url.password&&!url.hash&&
  /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(url.hostname)&&
  /^[A-Za-z0-9_-]{87}$/.test(sub.keys.p256dh)&&/^[A-Za-z0-9_-]{22}$/.test(sub.keys.auth);
}
function prepare(subscription,alert){
 return push.generateRequestDetails(subscription,JSON.stringify(alert),{vapidDetails,TTL:1800});
}
async function processUser(row,instant){
 const state=row.diccio_progreso?.datos;
 if(!state?.perfil?.aviso)return;
 const local=new Intl.DateTimeFormat('sv-SE',{timeZone:row.zone,dateStyle:'short',timeStyle:'medium',hourCycle:'h23'}).format(instant);
 const day=local.slice(0,10),date=new Date(day+'T'+local.slice(-8));
 const sent=row.local_day===day?row.sent:{};
 const alerts=dueAlerts(words,state,date,day,sent);
 if(!alerts.length)return;
 let revision=row.revision;
 for(const alert of alerts){
  const req=prepare(row.subscription,alert);
  const next=crypto.randomUUID();
  const before={...sent};
  sent[alert.slot]=alert.id||true;
  const claim=await table().update({local_day:day,sent,revision:next}).eq('user_id',row.user_id).eq('revision',revision).select('revision');
  if(!claim.data?.length)return;
  revision=next;
  const response=await fetch(req.endpoint,{method:'POST',headers:req.headers,body:req.body,redirect:'error',signal:AbortSignal.timeout(8000)});
  await response.body?.cancel();
  if([404,410].includes(response.status)){
   await table().delete().eq('user_id',row.user_id).eq('revision',revision);return;
  }
  if(!response.ok){
   await table().update({sent:before}).eq('user_id',row.user_id).eq('revision',revision);
   throw Error('Push rejected');
  }
 }
}
async function dispatch(instant){
 let cursor='',failed=0,checked=0;
 for(;;){
  let query=table().select('*,diccio_progreso(datos)').order('user_id').limit(25);
  if(cursor)query=query.gt('user_id',cursor);
  const {data,error}=await query;if(error)throw error;
  const results=await Promise.allSettled(data.map(row=>processUser(row,instant)));
  failed+=results.filter(r=>r.status==='rejected').length;checked+=data.length;
  if(data.length<25)break;
  cursor=data.at(-1).user_id;
 }
 return reply({checked,failed},failed?502:200);
}

Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return reply({},405);
 try{
  const cron=req.headers.get('x-diccio-cron');
  if(cron&&Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(cron))),b=>b.toString(16).padStart(2,'0')).join('')===env('DICCIO_CRON_HASH')){
   const {minute,probe}=await req.json();
   if(probe){
    // Verify encryption in this runtime without contacting a delivery service.
    const sample={endpoint:'https://fcm.googleapis.com/fcm/send/test',keys:{auth:'AAAAAAAAAAAAAAAAAAAAAA',p256dh:publicKey}};
    const signed=prepare(sample,{title:'Termin',body:'cita'});
    return reply({encrypted:signed.body.length>100,signed:!!signed.headers.Authorization,words:words.length});
   }
   const instant=new Date(minute);
   if(!(Math.abs(Date.now()-instant.getTime())<120000))return reply({},400);
   return await dispatch(instant);
  }
  if(req.headers.get('origin')!=='https://diccio.latido.ch')return reply({},403);
  const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  if(!token)return reply({},401);
  const {data:{user}}=await db.auth.getUser(token);
  if(!user)return reply({},401);
  const {action,subscription,zone,word}=await req.json();
  if(action==='status'||action==='test'){
   const {data:row,error}=await table().select('subscription').eq('user_id',user.id).maybeSingle();
   if(error)return reply({},500);
   const active=!!row&&row.subscription.endpoint===subscription.endpoint;
   if(action==='status')return reply({ok:true,active});
   const p=words.find(p=>p.id===word);
   if(!active||!p||!allowed(row.subscription))return reply({},400);
   const test=prepare(row.subscription,{title:p.w,body:p.es,id:p.id,slot:'test',icon:notificationIcon(p)});
   const response=await fetch(test.endpoint,{method:'POST',headers:test.headers,body:test.body,redirect:'error',signal:AbortSignal.timeout(8000)});
   await response.body?.cancel();
   return reply({ok:response.ok},response.ok?200:502);
  }
  if(action==='disable'){
   const {error}=await table().delete().eq('user_id',user.id).eq('subscription->>endpoint',subscription.endpoint);
   return reply({ok:!error},error?500:200);
  }
  if(action!=='enable'||!allowed(subscription)||typeof zone!=='string')return reply({},400);
  new Intl.DateTimeFormat('es',{timeZone:zone});
  prepare(subscription,{title:'Diccio',body:'Prueba'});
  const {error}=await table().upsert({user_id:user.id,subscription,zone,revision:crypto.randomUUID()},{onConflict:'user_id',defaultToNull:false});
  return reply({ok:!error},error?409:200);
 }catch{return reply({ok:false},400)}
});
