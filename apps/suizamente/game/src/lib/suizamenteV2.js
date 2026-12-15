import {scheduleSzRead} from './suizamenteReadQueue'
/* global structuredClone, AbortController, Event, CustomEvent */
import {supabase,recoverSupabaseSession,invalidateSupabaseSession} from './supabase'
import {notify} from './suizamenteNotices'
import {normalizeSzSettings} from './suizamenteSettings'
import {withGermanPlaces} from './suizamentePlaces'
import {holdAppUpdate} from '../../updateSafety'
export {cantonNames} from './suizamentePlaces'
const pendingReads=new Map()
const handoffs=new Map()
const recentReads=new Map(),readTtl={entrada:3000,arranque:3000,'mejoras/resumen':1500,'mejoras/decorar':1500,negocios:1500,config:30000,jugador:1000,partidas:1000,emparejamiento:1000,mapa:1500,album:1500,tienda:1500,amigos:1500,perfil:3000,logros:5000,misiones:3000,liga:5000,dia:1000}
let revision=0,handoffRevision=0,reader=null
supabase.auth.onAuthStateChange((_event,session)=>{
 const actor=session?.user?.id||'invitado'
 if(reader!==actor){recentReads.clear();handoffs.clear();revision++;handoffRevision++;reader=actor}
})
let guestQueue=Promise.resolve()
export const SV_STATE='suizamente:estado'
export const SV_AVATARS='suizamente:avatares'
// Display only the last server response for the current account while revalidating.
// Memory-only, short-lived, and invalidated by every mutation/account change.
export function peekSzData(path,owner){
 if(!owner||reader!==owner)return null
 const cached=recentReads.get(path+'|'+owner+'|'+revision)
 return cached&&cached.displayUntil>Date.now()?structuredClone(cached.value):null
}
export function szKey(){
  const bytes=new Uint8Array(16);crypto.getRandomValues(bytes)
  bytes[6]=bytes[6]&15|64;bytes[8]=bytes[8]&63|128
  const hex=[...bytes].map(n=>n.toString(16).padStart(2,'0')).join('')
  return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20)
}

export async function szApi(path, {method='GET',body,fresh=false,priority='auto',silent=false}={}) {
  const release=method!=='GET'?holdAppUpdate():()=>{}
  try{return await requestSzApi(path,{method,body,fresh,priority,silent})}finally{release()}
}
async function requestSzApi(path, {method='GET',body,fresh=false,priority='auto',silent=false}={}) {
  let guest=localStorage.getItem('suizamente:jugador')
  if(!guest&&crypto.randomUUID){guest=crypto.randomUUID();localStorage.setItem('suizamente:jugador',guest)}
  const {data:{session}}=await supabase.auth.getSession()
  const actor=session?.user?.id||'invitado'
  if(reader!==actor){handoffs.clear();handoffRevision++}
  // Preparing a share code cannot change balances, cards, matches or friends.
  // Do not discard already loaded tabs when these drafts are warmed in Amigos.
  const draftOnly=method==='POST'&&['invitaciones','amigos/invitaciones'].includes(path)
  const stateWrite=method!=='GET'&&!draftOnly&&path!=='novedades/leer'
  const gameWrite=stateWrite
  if(gameWrite){handoffs.clear();handoffRevision++}
  if(reader!==actor||stateWrite){recentReads.clear();revision++;reader=actor}
  const key=path+'|'+actor+'|'+revision,ttl=readTtl[path]||0,startedRevision=revision,startedHandoff=handoffRevision,cached=recentReads.get(key)||handoffs.get(path+'|'+actor)
  if(method==='GET'&&!fresh&&cached&&cached.until>Date.now()){
    const data=structuredClone(cached.value)
    // A preloaded response can arrive before the game's avatar listener mounts.
    if(data.avatares)window.dispatchEvent(new CustomEvent(SV_AVATARS,{detail:{userId:session?.user?.id,photos:data.avatares}}))
    return data
  }
  if(method==='GET'&&pendingReads.has(key))return pendingReads.get(key)
  const execute=async()=>{
  const send=async token=>{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);try{const response=await fetch('/api/suizamente/'+path,{
    method,credentials:'same-origin',cache:'no-store',signal:controller.signal,priority,
    headers:{'Content-Type':'application/json',...(guest?{'X-Jugador-Id':guest}:{}),...(token?{Authorization:'Bearer '+token}:{})},
    ...(body?{body:JSON.stringify(body)}:{}),
  });let data
  // fetch resolves at the headers. Keep the deadline until the body is read:
  // otherwise a discarded mobile socket can hold a read slot indefinitely.
  try{data=await response.json()}catch(cause){if(controller.signal.aborted)throw cause;const error=new Error('No se pudo conectar con Suizamente. Inténtalo otra vez.');error.invalidResponse=true;throw error}
  return {response,data}
  }catch(cause){if(controller.signal.aborted){const error=new Error('La carga ha tardado demasiado');error.name='AbortError';throw error}throw cause}finally{clearTimeout(timeout)}}
  // Recover discarded iOS sockets and temporary gateway failures quietly. Never
  // replay a mutation: the server might have already committed its transaction.
  const read=async token=>{for(let attempt=0;;attempt++){
    try{const result=await send(token),{response}=result;if(method!=='GET'||attempt||!navigator.onLine||response.headers.has('Retry-After')||![500,502,503,504].includes(response.status))return result}
    catch(error){if(method!=='GET'||attempt||!navigator.onLine||error.name==='AbortError')throw error}
    await new Promise(resolve=>setTimeout(resolve,200))
  }}
  let result
  try{
    result=await read(session?.access_token)
    if(result.response.status===401&&result.data?.sesionCaducada&&session?.access_token){const renewed=await recoverSupabaseSession(session.access_token,session.user?.id);if(renewed?.access_token){result=await read(renewed.access_token);if(result.response.status===401&&result.data?.sesionCaducada)await invalidateSupabaseSession(renewed.access_token)}}
  }catch(cause){const error=cause.invalidResponse?cause:new Error(method==='GET'?'No se pudo cargar. Comprueba la conexión y vuelve a intentarlo.':'No se pudo confirmar la acción. Comprueba la conexión y vuelve a intentarlo.');if(method!=='GET'&&!silent)notify(error,{error:true});throw error}
  const {response}=result
  let {data}=result
  if(!response.ok){const error=new Error(data.error||'Algo ha fallado. Inténtalo otra vez.');error.status=response.status;error.partida=data.partida;if(method!=='GET'&&!silent)notify(error,{error:true});throw error}
  const current=reader===actor&&(method!=='GET'||revision===startedRevision)
  if(current)window.dispatchEvent(new Event('suizamente:conexion-restablecida'))
  const billingView=/^negocios\/[0-9a-f-]{36}\/panel(?:\?|$)/i.test(path)?data:null
  data=withGermanPlaces(withoutFlags(data))
  // Prime Home cards from the same authorized transaction before they mount.
  if(current&&path==='arranque'&&data.lecturas){
    const reads=data.lecturas;delete data.lecturas
    for(const [resource,value] of [...Object.entries(reads),['jugador',data]]){
      if(!['jugador','partidas','misiones','liga','dia','tienda'].includes(resource))continue
      recentReads.set(resource+'|'+actor+'|'+revision,{until:Date.now()+3000,displayUntil:Date.now()+30000,value:structuredClone(value)})
    }
  }
  // Only the new, server-authorized business panel may show its invoice email.
  // Every legacy response and every public business profile keeps the old filter.
  if(billingView?.negocio?.datos?.email&&data.negocio?.datos)data.negocio.datos.email=billingView.negocio.datos.email
  if(billingView?.cambios)data.cambios?.forEach((c,i)=>{if(c.datos&&billingView.cambios[i]?.datos?.email)c.datos.email=billingView.cambios[i].datos.email})
  if(current&&data.avatares)window.dispatchEvent(new CustomEvent(SV_AVATARS,{detail:{userId:session?.user?.id,photos:data.avatares}}))
  if(current&&data.identidad?.startsWith('invitado-'))localStorage.setItem('suizamente:jugador',data.identidad.slice(9))
  if(current&&data.jugador)window.dispatchEvent(new CustomEvent(SV_STATE,{detail:data}))
  if(method==='GET'&&ttl&&revision===startedRevision)recentReads.set(key,{until:Date.now()+ttl,displayUntil:Date.now()+30000,value:structuredClone(data)})
  return data
  }
  // The first anonymous response establishes the HttpOnly credential. Serialize
  // anonymous calls so parallel cards/bootstrap requests cannot replace it.
  const queued=()=>method==='GET'?scheduleSzRead(()=>{if(reader!==actor){const error=new Error('La cuenta ha cambiado');error.name='AbortError';throw error}return execute()},priority):execute()
  const request=session?queued():guestQueue.then(queued)
  if(!session)guestQueue=request.catch(()=>{})
  if(method==='GET')pendingReads.set(key,request)
  let committed
  try{committed=await request;return committed}finally{
    // A read may finish while a write is in flight. Discard that snapshot again
    // at completion (also after an unknown network outcome), so it cannot win.
    if(stateWrite&&reader===actor){
      recentReads.clear();revision++
      const uncontested=gameWrite&&handoffRevision===startedHandoff
      if(gameWrite){handoffs.clear();handoffRevision++}
      // These creation responses already ARE the destination's saved snapshot.
      // Reuse them briefly instead of a second mobile round trip after navigation.
      const snapshot=uncontested&&method==='POST'&&committed?.id&&(
        path==='partidas'&&typeof committed.fase==='string'?'partidas/'+committed.id:
        path==='sobres'&&Number.isInteger(committed.giradas)&&Number.isInteger(committed.total)?'sobres/'+committed.id:null)
      // A notice acknowledgement cannot change a match or a pack. Keep this
      // handoff independent of cosmetic writes; every other write clears it.
      if(snapshot)handoffs.set(snapshot+'|'+actor,{until:Date.now()+2000,value:structuredClone(committed)})
    }
    if(pendingReads.get(key)===request)pendingReads.delete(key)
  }
}
// Preserve canonical ids and option indexes; flags are replaced only in the view.
function withoutFlags(value){
  if(typeof value==='string')return value.replace(/\p{Regional_Indicator}{2}|\u{1F3F3}\uFE0F?|\u{1F3F4}|\u{1F6A9}/gu,'📍').replace(/[\w.+%\-]+@[\w.\-]+\.[a-z]{2,}/gi,'[contacto oculto]')
  if(Array.isArray(value))return value.map(withoutFlags)
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,withoutFlags(v)]))
  return value
}
export function szSettings() {
  try{return normalizeSzSettings(JSON.parse(localStorage.getItem('suizamente:ajustes')||'{}'))}catch{return normalizeSzSettings()}
}
export const countryNames={AR:'Argentina',BO:'Bolivia',CL:'Chile',CO:'Colombia',CR:'Costa Rica',CU:'Cuba',DO:'República Dominicana',EC:'Ecuador',SV:'El Salvador',GQ:'Guinea Ecuatorial',ES:'España',GT:'Guatemala',HN:'Honduras',MX:'México',NI:'Nicaragua',PA:'Panamá',PY:'Paraguay',PE:'Perú',PR:'Puerto Rico',UY:'Uruguay',VE:'Venezuela',CH:'Suiza, nací aquí',otro:'Otro país'}
export function timeLeft(when,now=Date.now()) {
  const hours=Math.max(0,Math.ceil((Date.parse(when)-now)/3600000))
  return hours>=24?Math.floor(hours/24)+' d '+hours%24+' h':hours+' h'
}
