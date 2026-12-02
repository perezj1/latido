import {useCallback,useEffect,useRef,useState} from 'react'
import {useSv} from './Context'
import {ShareImage} from './ShareImage'
import {scenePhoto} from './mapPhotos'
import {mapImage} from './shareData'
import {szApi} from '../../../lib/suizamenteV2'
import './experience.css'
const renderer=()=>import('./experienceStory')
export function ExperienceShare({kind,map,canton,result,onClose}){
 const {config,player,map:currentMap}=useSv(),[choice,setChoice]=useState('antes'),pictures=useRef(null)
 const region=config.mapa.regiones.findIndex(r=>r.cantones.some(c=>c.id===canton)),name=config.mapa.regiones[region]?.cantones.find(c=>c.id===canton)?.nombre,enhanced=config.experiencia?.compartir===true
 useEffect(()=>{if(!enhanced&&kind!=='canton')onClose()},[enhanced,kind,onClose])
 const makeData=useCallback(async includeName=>{
  const nickname=includeName&&!/@/.test(player.apodo)?player.apodo:undefined,common={tipo:'experiencia',enlace:'suizamente.latido.ch',apodo:nickname}
  if(kind==='record')return {...common,plantilla:'record',puntos:result.puntos,aciertos:result.aciertos,racha:result.mejor_racha,segundos:config.mejoras.minuto.segundos,nuevo:result.nuevo_record,texto:'He hecho '+result.puntos+' puntos en El minuto suizo. ¿Me superas?'}
  // Deliberate whitelist: no solution, answer, option text or fact enters the image.
  if(kind==='misterio')return {...common,plantilla:'misterio',resuelto:result.resuelto,pregunta:result.pregunta&&!result.pregunta.toLocaleLowerCase('es').includes(String(result.solucion||'').toLocaleLowerCase('es'))?result.pregunta:'¿Lo descubres tú?',pistas:result.pistasAbiertas,totalPistas:config.mejoras.misterio.pistas,racha:result.racha,texto:'He jugado el misterio de hoy con '+result.pistasAbiertas+' pistas. ¿Lo descubres tú?'}
  if(choice==='suiza'||!enhanced){
   const actual=currentMap||map,photo=await scenePhoto(actual,config,{whole:true})
   return {...mapImage(actual,player,config,photo),apodo:nickname}
  }
  if(!pictures.current)pictures.current=(async()=>{
   const before=await scenePhoto({...map,region,niveles:{...map.niveles,[canton]:1}},config,{selected:canton,decorations:false,onlySelected:true})
   const after=await scenePhoto({...map,region},config,{selected:canton,onlySelected:true})
   const dec=config.mejoras?.decorar?.activo?await szApi('mejoras/decorar'):null
   return {antes:before.foto,despues:after.foto,decoraciones:(dec?.puestas||[]).filter(d=>d.canton===canton&&d.vuelta===map.vuelta).length}
  })().catch(e=>{pictures.current=null;throw e})
  return {...common,...await pictures.current,plantilla:'canton',nombre:name,nivel:map.niveles[canton]||0,maximo:config.mapa.nivelesPorCanton,racha:player.racha||0,texto:name+', antes y después. ¿Cómo quedaría el tuyo?'}
 },[kind,choice,canton,map,result,config,player,region,name,enhanced,currentMap])
 const title=kind==='canton'?'Compartir '+name:kind==='record'?'Compartir mi récord':'Compartir sin decir la solución'
 return <ShareImage experience={enhanced} makeData={makeData} apodo={player.apodo} onClose={onClose} title={enhanced?title:undefined} renderer={!enhanced||choice==='suiza'&&kind==='canton'?undefined:renderer} fileName={enhanced?'suizamente-'+kind+'.png':'mi-suiza.png'} choices={kind==='canton'&&enhanced?<fieldset className="sv-exp-share-choices"><legend>Qué imagen quieres compartir</legend>{[['antes','Antes y después'],['suiza','Mi Suiza']].map(([id,label])=><label key={id}><input type="radio" name="imagen-canton" value={id} checked={choice===id} onChange={()=>setChoice(id)}/>{label}</label>)}</fieldset>:null}/>
}
