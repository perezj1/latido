import { startAutomaticUpdates } from './updates.js';
// This module is imported by the entry point, before the lazy UI and login.
const installedKey='diccio:install:installed';
const readInstalled=()=>{try{return localStorage.getItem(installedKey)==='1'}catch{return false}};
const modes=['standalone','minimal-ui','window-controls-overlay'].map(mode=>matchMedia(`(display-mode: ${mode})`));
const standalone=()=>modes.some(mode=>mode.matches)||navigator.standalone===true;
let invitation=null,busy=false,installed=standalone()||readInstalled(),registered=false;
const listeners=new Set();
const notify=()=>listeners.forEach(listener=>listener());
export const installationState=()=>({available:!!invitation,busy,installed:installed||standalone()});
export function subscribeInstallation(listener){listeners.add(listener);return()=>listeners.delete(listener)}
function rememberInstalled(){installed=true;invitation=null;try{localStorage.setItem(installedKey,'1')}catch{}notify()}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();if(standalone())return;
 // A new offer also handles reinstalling after a previous uninstall.
 installed=false;try{localStorage.removeItem(installedKey)}catch{}invitation=event;notify();
});
window.addEventListener('appinstalled',rememberInstalled);
for(const mode of modes)mode.addEventListener('change',()=>{if(standalone())rememberInstalled()});
window.addEventListener('storage',event=>{if(event.key===installedKey&&event.newValue==='1')rememberInstalled()});
if(standalone())rememberInstalled();
export function installationPlatform(){
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/i.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const brave=typeof navigator.brave?.isBrave==='function'||/Brave\//i.test(ua);
 return {ios,brave,android:/Android/i.test(ua),macSafari:!ios&&/Macintosh/i.test(ua)&&/Safari/i.test(ua)&&!/Chrome|Chromium|Edg|OPR/i.test(ua),embedded:/FBAN|FBAV|Instagram|; wv\)|Line\//i.test(ua)};
}
// Invoke prompt before the first await, while the click's user activation is live.
export async function requestInstallation(){
 if(installationState().installed)return 'installed';
 if(busy)return 'busy';
 const event=invitation;if(!event)return 'unavailable';
 invitation=null;busy=true;notify();
 try{
  const prompted=await event.prompt(),choice=event.userChoice?await event.userChoice:prompted;
  return installed?'installed':choice?.outcome==='accepted'?'accepted':'dismissed';
 }catch{return 'unavailable'}finally{busy=false;notify()}
}
export function registerInstallation(){
  if(registered)return requestInstallation;registered=true;
  if(import.meta.env.PROD)startAutomaticUpdates({build:import.meta.env.DICCIO_BUILD_ID});
  return requestInstallation;
}
