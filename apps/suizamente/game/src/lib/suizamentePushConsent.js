import {loadPushSettings,subscribeToPushNotifications,notifyPushStatusChanged} from './pushNotifications'
import {szApi} from './suizamenteV2'
import {supabase} from './supabase'
export const GAME_NOTICE_OPTIONS=[['retoDia','Reto del día'],['retos','Retos de amigos'],['asaltos','Asaltos a tu cantón'],['novedades','Logros, misiones y novedades']]

// Called only after an explicit activation tap. Passive sync never resets choices.
export async function activateAllGameNotices({user,player,config,updateSettings}){
 const sameAccount=async()=>{const {data:{session}}=await supabase.auth.getSession();if(session?.user?.id!==user?.id)throw Error('La cuenta ha cambiado. Vuelve a activar tus avisos.')}
 await subscribeToPushNotifications({user,settings:loadPushSettings(),userCanton:player.canton,announce:false})
 await sameAccount()
 await updateSettings(current=>({...current,avisos:{...Object.fromEntries(Object.keys(current.avisos||{}).map(k=>[k,true])),turnos:true,retoDia:true,retos:true,asaltos:true,novedades:true}}))
 if(config.mejoras?.unToque?.activo){
  const previous=await szApi('mejoras/avisos',{fresh:true})
  await sameAccount()
  await szApi('mejoras/avisos',{method:'PUT',body:{...previous,ideas:true,misterio:true}})
 }
 notifyPushStatusChanged()
}
