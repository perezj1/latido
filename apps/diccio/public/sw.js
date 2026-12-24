const CACHE='diccio-__VERSION__',BUILD='__BUILD_ID__',FILES=/*PRECACHE*/[];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(file,{cache:'reload'})))).then(()=>self.skipWaiting())));
const accessPath=path=>/^\/(auth(?:\/|$)|entrar(?:\/|$)|crear-cuenta(?:\/|$)|recuperar-contrasena(?:\/|$)|revisa-tu-correo(?:\/|$)|con-latido(?:\/|$))/.test(path);
async function updateClient(client){
 if(accessPath(new URL(client.url).pathname))return;
 const answer=await new Promise(resolve=>{
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve('legacy')},1500);
  channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data)};
  try{client.postMessage({type:'DICCIO_PREPARE_UPDATE',version:BUILD},[channel.port2])}catch{clearTimeout(timer);resolve('legacy')}
 });
 // Older released apps have no update listener: navigate them once as well.
 // Do not await navigation during activate: its fetch must wait for activation to finish.
 if(!['current','defer','handled'].includes(answer))client.navigate(client.url).catch(()=>{});
}
self.addEventListener('message',event=>{if(event.data?.type==='DICCIO_GET_VERSION')event.ports[0]?.postMessage({version:BUILD})});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const previous=(await caches.keys()).filter(key=>key.startsWith('diccio-')&&key!==CACHE);
 await self.clients.claim();
 if(previous.length)await Promise.all((await self.clients.matchAll({type:'window'})).map(updateClient));
 await Promise.all(previous.map(key=>caches.delete(key)));
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname==='/version.json'||url.pathname.startsWith('/auth')||url.pathname.startsWith('/api')||req.headers.has('Authorization'))return;
 if(req.mode==='navigate'){
  const shell=()=>caches.open(CACHE).then(cache=>cache.match('/index.html',{ignoreVary:true}));
  event.respondWith(fetch(req).then(response=>response.ok?response:shell()).catch(shell));return;
 }
 // Only the build's explicit public asset list is cacheable. No credentials or API responses.
 if(FILES.includes(url.pathname)&&!url.search)event.respondWith(caches.open(CACHE).then(cache=>cache.match(req,{ignoreVary:true})).then(cached=>cached||fetch(req)));
});

self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const url=new URL('/descubre',self.location.origin);
 const word=event.notification.data?.word;
 if(word)url.searchParams.set('palabra',word);
 event.waitUntil(self.clients.openWindow(url.href));
});

self.addEventListener('push',event=>{
 const alert=event.data?.json();
 if(!alert?.title||!alert.body)return;
 event.waitUntil(self.registration.showNotification(alert.title,{
  body:alert.body,icon:alert.icon==='/marca/icon-ch-192.png'?alert.icon:'/marca/icon-192.png',tag:'diccio-'+alert.slot,
  data:{word:alert.id}
 }));
});
