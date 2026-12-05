let pendingWrites=0
export const hasPendingAppWrites=()=>pendingWrites>0
export function holdAppUpdate(){
 pendingWrites++
 let released=false
 return()=>{if(released)return;released=true;pendingWrites--;globalThis.window?.dispatchEvent(new Event('suizamente:actualizacion-segura'))}
}
