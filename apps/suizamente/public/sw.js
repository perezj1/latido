const CACHE='suizamente-game-__BUILD_ID__'
const VERSION='__BUILD_ID__'
const FILES=/*PRECACHE*/[]
const handledClients=new Set(),refreshingClients=new Set(),announcingClients=new Set()
const clientVersions=new Map()
const clientLocations=new Map(),pendingWrites=new Map()
function validAsset(path,response){
 if(!response?.ok)return false
 const type=response.headers.get('Content-Type')||''
 if(/^\/assets\/.*\.js$/.test(path))return /(?:java|ecma)script/i.test(type)
 if(/^\/assets\/.*\.css$/.test(path))return /text\/css/i.test(type)
 if(path==='/suizamente-assets/mapa3d.json')return /application\/json/i.test(type)
 if(path==='/suizamente-assets/mapa-cantones.svg')return /image\/svg\+xml/i.test(type)
 return true
}
async function fetchAsset(request,path){
 for(let attempt=0;;attempt++){
  try{
   const response=await fetch(request)
   if(attempt||response.headers.has('Retry-After')||self.navigator?.onLine===false||validAsset(path,response)||![200,500,502,503,504].includes(response.status))return response
   await response.body?.cancel()
  }catch(error){if(attempt||self.navigator?.onLine===false)throw error}
  // Recover a transient CDN/socket failure before the browser caches a rejected
  // module import. Only static GETs; never replay game actions or auth requests.
  await new Promise(resolve=>setTimeout(resolve,200))
 }
}
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())))
function safeLegacyUrl(address){try{const url=new URL(address);return url.origin===self.location.origin&&!url.search&&!url.hash&&/^\/suizamente\/?$/.test(url.pathname)}catch{return false}}
async function pruneCaches(){
 const clients=await self.clients.matchAll({type:'window'}),keep=new Set([CACHE])
 // Unknown/legacy clients may still need their old immutable chunks.
 for(const client of clients){const version=clientVersions.get(client.id);if(!version)return;keep.add('suizamente-game-'+version)}
 for(const name of await caches.keys())if(name.startsWith('suizamente-game-')&&!keep.has(name))await caches.delete(name)
}
async function announce(client){
 if(!client||handledClients.has(client.id)||refreshingClients.has(client.id)||announcingClients.has(client.id))return
 announcingClients.add(client.id)
 try{
 const handled=await new Promise(resolve=>{
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(false)},1500)
  channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data?.handled===true?event.data:null)}
  client.postMessage({type:'SUIZAMENTE_UPDATE_READY',version:VERSION},[channel.port2])
 })
 if(handled){handledClients.add(client.id);clientVersions.set(client.id,handled.version);return}
 // Bootstrap already-installed clients that predate the update listener.
 // Never navigate an old game, login, profile or other editor automatically.
 const current=await self.clients.get(client.id),recent=clientLocations.get(client.id)
 if(!current||!recent?.safe||Date.now()-recent.at>5000||pendingWrites.get(client.id))return
 try{
  const response=await fetch('/app-version.json',{cache:'no-store'}),data=await response.json()
  if(data.version!==VERSION)return
  const target=await self.clients.get(client.id),latest=clientLocations.get(client.id)
  if(!target||!latest?.safe||Date.now()-latest.at>5000||pendingWrites.get(client.id))return
  refreshingClients.add(client.id)
  // Do not await the navigation inside activate: its fetch waits for activation.
  // WindowClient.url is the document's creation URL and can be stale in a SPA.
  // A fresh passive Home API read supplies its actual same-origin referrer.
  target.navigate(latest.url).catch(()=>refreshingClients.delete(client.id))
 }catch{refreshingClients.delete(client.id)}
 }finally{announcingClients.delete(client.id)}
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const previous=(await caches.keys()).filter(name=>name.startsWith('suizamente-game-')&&name!==CACHE)
 await self.clients.claim()
 if(previous.length)await Promise.all((await self.clients.matchAll({type:'window'})).map(client=>announce(client).catch(()=>{})))
 await pruneCaches()
})()))
self.addEventListener('message',event=>{if(event.data?.type==='SUIZAMENTE_VERSION'){
 if(event.source?.id&&/^[a-f0-9]{12,64}$/.test(event.data.clientVersion||''))clientVersions.set(event.source.id,event.data.clientVersion)
 event.ports?.[0]?.postMessage({version:VERSION});event.waitUntil(pruneCaches())
}})
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(url.origin===self.location.origin&&url.pathname.startsWith('/api/suizamente/')&&event.clientId){
  const passive=event.request.method==='GET'&&/^\/api\/suizamente\/(?:jugador|partidas|liga|dia|tienda|misiones|capacidades|mapa|mejoras\/resumen|modos\/pagina)$/.test(url.pathname)
  const home=passive&&safeLegacyUrl(event.request.referrer)
  // Other background reads must not undo a game/editor request that blocked
  // the reload. Only a new Home match-list read can make it safe again.
  if(!home||url.pathname==='/api/suizamente/partidas')clientLocations.set(event.clientId,{url:event.request.referrer,safe:home,at:Date.now()})
  if(event.request.method!=='GET'){
   const id=event.clientId;pendingWrites.set(id,(pendingWrites.get(id)||0)+1)
   // Transparent, single request; never cache or retry a mutation.
   event.respondWith(fetch(event.request).finally(()=>pendingWrites.set(id,Math.max(0,(pendingWrites.get(id)||1)-1))))
   return
  }
  if(url.pathname==='/api/suizamente/partidas'&&!handledClients.has(event.clientId))event.waitUntil(self.clients.get(event.clientId).then(announce).catch(()=>{}))
 }
 if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname==='/app-version.json'||url.pathname.startsWith('/api/')||url.pathname.startsWith('/auth')||url.pathname==='/cuenta')return
 if(event.request.mode==='navigate'){event.respondWith(fetch(new Request(event.request,{cache:'no-store'})).catch(async()=>{const cache=await caches.open(CACHE);return cache.match('/index.html')}));return}
 const staticAsset=/^\/assets\/[^/]+\.(?:js|css|woff2?)$/.test(url.pathname)||/^\/suizamente-assets\/(?:mapa3d\.json|mapa-cantones\.svg)$/.test(url.pathname)
 if(FILES.includes(url.pathname)||staticAsset)event.respondWith((async()=>{const cache=await caches.open(CACHE),saved=await cache.match(event.request);if(validAsset(url.pathname,saved))return saved;if(url.pathname.startsWith('/assets/')){const old=await caches.match(event.request);if(validAsset(url.pathname,old))return old}const response=await fetchAsset(event.request,url.pathname);if(validAsset(url.pathname,response))event.waitUntil(cache.put(event.request,response.clone()));return response})())
})
function notificationUrl(data={}){try{const url=new URL(data.url||data.href||data.data?.href||'/suizamente',self.location.origin);if(/^\/suizamente(?:\/|$)/.test(url.pathname))return self.location.origin+url.pathname+url.search+url.hash}catch{}return self.location.origin+'/suizamente'}
self.addEventListener('push',event=>{let data;try{data=event.data.json()}catch{return}event.waitUntil(self.registration.showNotification(data.title||'Suizamente',{body:data.body||'',icon:'/suizamente-assets/icon-192.png',badge:'/suizamente-assets/icon-192.png',tag:data.tag,data:{url:notificationUrl(data)}}))})
self.addEventListener('notificationclick',event=>{event.notification.close();const url=new URL(notificationUrl(event.notification.data));url.searchParams.set('desdeAviso','1');const target=url.href;event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async clients=>{for(const client of clients)if(new URL(client.url).origin===self.location.origin){try{const destination=await client.navigate(target);return (destination||client).focus()}catch{break}}return self.clients.openWindow(target)}))})
