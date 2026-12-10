const key='suizamente:entrada-notificacion'
let fromNotification=false

// Capture the worker's launch marker before the router builds its history. Keep
// it for this tab's session, including reloads and returning from a game to Home.
export function initializeNotificationEntry(){
 const url=new URL(window.location.href)
 if(url.searchParams.get('desdeAviso')==='1'){
  fromNotification=true
  try{sessionStorage.setItem(key,'1')}catch{/* Memory still covers this launch. */}
  url.searchParams.delete('desdeAviso')
  window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash)
 }else try{fromNotification=sessionStorage.getItem(key)==='1'}catch{}
}
export function openedFromNotification(){return fromNotification}
