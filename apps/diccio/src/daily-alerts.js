import {adaptLevel} from './rewards.js';
import {applicationServerKey} from './push-key.js';
import {notificationIcon,notificationSettings,notificationTimes,chooseNotification,formatTime} from './notifications.js';

export function dueAlerts(words,state,date,day,sent){
 const settings=notificationSettings(state.perfil.aviso);
 const now=formatTime(date.getHours()*60+date.getMinutes());
 const taken=new Set(Object.values(sent));
 const level=adaptLevel(state.perfil.nivel,state.g,[...new Set(words.map(p=>p.niv))]);
 const bank=words.filter(p=>p.niv===level&&!taken.has(p.id));
 const alerts=[],recent=words.filter(p=>taken.has(p.id)).map(p=>p.cat);
 notificationTimes(settings).forEach((time,index)=>{
  const slot='word'+index;
  if(time!==now||sent[slot])return;
  const word=chooseNotification(bank.filter(p=>!taken.has(p.id)),state,null,Math.random,recent);
  if(!word)return;
  taken.add(word.id);recent.push(word.cat);
  alerts.push({slot,id:word.id,title:word.w,body:word.es,icon:notificationIcon(word)});
 });
 if(settings.on&&settings.hora===now&&settings.dias.includes((date.getDay()+6)%7)&&!sent.reminder&&!state.dias?.includes(day)){
  alerts.push({slot:'reminder',id:'',title:'Diccio',body:'Practica hoy para mantener tu racha.'});
 }
 return alerts;
}

const key=id=>'diccio:alerts:'+id;
export function alertsEnabled(id){
 try{return globalThis.Notification?.permission==='granted'&&localStorage.getItem(key(id))==='1'}catch{return false}
}
export const remotePush=()=>location.hostname==='diccio.latido.ch';
async function requestPush(client,action,subscription){
 const {data,error}=await client.functions.invoke('diccio-push',{body:{action,subscription:subscription.toJSON(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone}});
 if(error||!data?.ok)throw Error('Push');
 return data;
}
export async function checkSubscription(id,client){
 if(!remotePush()||!alertsEnabled(id))return;
 const sub=await (await navigator.serviceWorker.ready).pushManager?.getSubscription();
 if(!sub||!(await requestPush(client,'status',sub)).active)localStorage.removeItem(key(id));
}
export async function disableAlerts(id,client){
 const reg=await navigator.serviceWorker?.getRegistration();
 const subscription=await reg?.pushManager?.getSubscription();
 if(subscription){
  try{await requestPush(client,'disable',subscription)}
  catch{if(!await subscription.unsubscribe())throw Error('Push')}
  await subscription.unsubscribe().catch(()=>{});
 }
 localStorage.removeItem(key(id));
 return 'Avisos desactivados en este dispositivo';
}
export async function toggleAlerts(id,client){
 if(alertsEnabled(id))return disableAlerts(id,client);
 if(!globalThis.Notification||!navigator.serviceWorker)return 'Instala Diccio y ábrela desde la pantalla de inicio.';
 if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')return 'Permite las notificaciones en los ajustes del navegador.';
 if(remotePush()){
  const reg=await navigator.serviceWorker.ready;
  if(!reg.pushManager)return 'Este navegador no admite las notificaciones. Prueba desde la app instalada.';
  const subscription=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
  await requestPush(client,'enable',subscription);
  localStorage.setItem(key(id),'1');
  return 'Recibirás tus avisos en este dispositivo';
 }
 localStorage.setItem(key(id),'1');
 return 'Avisos activos mientras Diccio está abierta';
}

// A suspended browser cannot run timers. Never catch up by sending a backlog.
export async function deliverLocal(words,state,id,date,day){
 if(!id||!alertsEnabled(id))return;
 const run=async()=>{
  const reg=await navigator.serviceWorker.getRegistration();
  if(!reg?.active||!alertsEnabled(id))return;
  const storage=key(id)+':sent';
  const last=JSON.parse(localStorage.getItem(storage)||'{}');
  const sent=last.day===day?last.sent:{};
  for(const alert of dueAlerts(words,state,date,day,sent)){
   await reg.showNotification(alert.title,{body:alert.body,icon:alert.icon||notificationIcon(),tag:'diccio-'+day+'-'+alert.slot,data:{word:alert.id}});
   sent[alert.slot]=alert.id||true;
   localStorage.setItem(storage,JSON.stringify({day,sent}));
  }
 };
 return navigator.locks?navigator.locks.request(key(id),run):run();
}
