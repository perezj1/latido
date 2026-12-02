/* Runs before the module entry, so a missing entry/chunk cannot leave a blank app. */
;(function(){
 const key='suizamente:recarga-recuperacion',cooldown=120000
 let reloading=false,waiting=false
 const chunkError=error=>/Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|Failed to load module script|error loading dynamically imported module|Unable to preload CSS/i.test(String(error?.message||error||''))
 function panel(){
  const root=document.getElementById('root')
  if(!root||root.querySelector('.standalone-recovery'))return
  // Never replace a functioning screen because a speculative preload failed.
  if(root.children.length&&!root.querySelector('.standalone-loading'))return
  const section=document.createElement('section');section.className='standalone-loading standalone-recovery';section.setAttribute('role','alert')
  const title=document.createElement('h1');title.textContent='No se pudo cargar Suizamente'
  const text=document.createElement('p');text.textContent=navigator.onLine?'Vuelve a intentarlo para abrir la versión actual.':'Comprueba tu conexión y vuelve a intentarlo.'
  const button=document.createElement('button');button.type='button';button.textContent='Reintentar';button.onclick=()=>location.reload()
  section.append(title,text,button);root.replaceChildren(section)
 }
 function recover(){
  if(reloading)return true
  if(!navigator.onLine){waiting=true;setTimeout(panel,0);return true}
  try{const last=Number(sessionStorage.getItem(key));if(last&&Date.now()-last<cooldown){setTimeout(panel,0);return false}sessionStorage.setItem(key,String(Date.now()))}catch{setTimeout(panel,0);return false}
  reloading=true
  // Preserve the route, authentication and all game state; only reload on a fault.
  navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{})
  setTimeout(()=>location.reload(),0)
  return true
 }
 window.suizamenteRecovery={recover,chunkError}
 window.addEventListener('vite:preloadError',event=>{const root=document.getElementById('root');if((!root?.children.length||root.querySelector('.standalone-loading'))&&recover())event.preventDefault()})
 window.addEventListener('unhandledrejection',event=>{if(chunkError(event.reason)&&recover())event.preventDefault()})
 window.addEventListener('error',event=>{
  const target=event.target,src=target?.src||target?.href||''
  if(chunkError(event.error||event.message)||target?.tagName==='SCRIPT'&&/\/(assets\/|game\/main\.)/.test(src))recover()
 },true)
 window.addEventListener('online',()=>{if(waiting){waiting=false;recover()}})
 const checkBlank=()=>{if(document.hidden)return;setTimeout(()=>{const root=document.getElementById('root');if(root&&!root.children.length)recover()},1000)}
 window.addEventListener('pageshow',checkBlank)
 document.addEventListener('visibilitychange',checkBlank)
})()
