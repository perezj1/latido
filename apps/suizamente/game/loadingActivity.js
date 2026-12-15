const listeners=new Set(),pending=new Set()
export const subscribeLoading=listener=>{listeners.add(listener);return()=>listeners.delete(listener)}
export const isScreenLoading=()=>pending.size>0
export function beginScreenLoading(){
 const request={};pending.add(request);listeners.forEach(listener=>listener())
 return()=>{if(pending.delete(request))listeners.forEach(listener=>listener())}
}
