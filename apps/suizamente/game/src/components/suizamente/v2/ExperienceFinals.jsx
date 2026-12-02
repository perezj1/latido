import {useEffect,useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {useSv} from './Context'
import {Avatar,Button,Card,Earnings,LatidoBackdrop,Sheet,Stamps} from './Shared'
import {Icono,IconText} from './Icono'
import {useData} from './useData'
import {useMoment} from './Moment'
import {chestSteps} from './moments'
import {useOpenPack} from './Rewards'
import {szApi} from '../../../lib/suizamenteV2'
import {nextTurn} from '../../../lib/suizamenteExperience'
import './experience.css'
export function ExperienceActionGroup({active,children}){return active?<div className="sv-exp-final-secondary">{children}</div>:<>{children}</>}
const noticeText=n=>String(n.datos?.texto||n.texto||'').replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u,'')
export function ExperienceNoticeList({items=[]}){return items.length?<ul className="sv-exp-notice-list">{items.map(n=><li key={n.id}><Icono nombre={n.tipo==='logro'?'trofeo':n.tipo==='liga'?'pradera':n.tipo==='nivel'?'xp':n.tipo==='mision'?'misiones':'moneda'} size={30}/><span><b><IconText>{noticeText(n)}</IconText></b>{n.datos?.detalle&&<small><IconText>{n.datos.detalle}</IconText></small>}</span></li>)}</ul>:null}
export function ExperienceSummaryBanner(){
 const {config,smallNotices=[],clearSmallNotices}=useSv(),[open,setOpen]=useState(false)
 if(!config.experiencia?.finales||!smallNotices.length)return null
 const types=[...new Set(smallNotices.map(n=>({mision:'Misión',logro:'logro',liga:'liga',nivel:'nivel'}[n.tipo]||'monedas')))]
 const close=()=>{clearSmallNotices(smallNotices.map(n=>n.id));setOpen(false)}
 return <><div className="sv-exp-summary-banner" role="status"><Icono nombre="regalo" size={28}/><span><b>{smallNotices.length} novedades</b><small>{new Intl.ListFormat('es').format(types)}</small></span><button onClick={()=>setOpen(true)}>Ver</button><button aria-label="Cerrar novedades" onClick={close}>✕</button></div>{open&&<Sheet title="Lo que has conseguido" onClose={close} footerClose={false}><p>Ya está en tu cuenta</p><ExperienceNoticeList items={smallNotices}/><Button onClick={close}>Seguir</Button></Sheet>}</>
}
export function useCollectedNotices(active){
 const {smallNotices=[],clearSmallNotices}=useSv(),[items,setItems]=useState([])
 useEffect(()=>{if(!active||!smallNotices.length)return;setItems(old=>[...old,...smallNotices.filter(n=>!old.some(p=>p.id===n.id))]);clearSmallNotices(smallNotices.map(n=>n.id))},[active,smallNotices,clearSmallNotices])
 return items
}
export function ExperienceCollectedNotices({card=false}){const items=useCollectedNotices(true);if(!items.length)return null;return card?<Card className="sv-exp-final-summary"><h2>Lo que te llevas</h2><ExperienceNoticeList items={items}/></Card>:<ExperienceNoticeList items={items}/>}
export function ContinueExperience({fallback='/suizamente',fallbackLabel='Juega ahora'}){
 const {data}=useData('partidas',{reuseCached:true}),turn=nextTurn(data?.partidas)
 return <Button to={turn?'/suizamente/partida/'+turn.id:fallback}>{turn?'Sigue: tu turno contra '+turn.rival.apodo:fallbackLabel}</Button>
}
export function ExperienceMatchFinish({match:m,onShare}){
 const {config,player}=useSv(),navigate=useNavigate(),{show}=useMoment(),[busy,setBusy]=useState(false),[error,setError]=useState(''),{data:list}=useData('partidas',{reuseCached:true}),turn=nextTurn(list?.partidas),items=useCollectedNotices(true)
 const back='/suizamente/partida/'+m.id+'?continuar=1',pack=useOpenPack(back),{data:chest,setData:setChest}=useData('cofres/'+m.cofre?.id,{enabled:!!m.cofre}),won=m.ganador===m.tuId
 async function rematch(){if(busy)return;setBusy(true);setError('');try{if(!m.rival){navigate('/suizamente/nueva');return}const next=await szApi('partidas',{method:'POST',body:{rival:m.rival.jugador_id||m.rival.id}});navigate('/suizamente/partida/'+next.id)}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function openChest(){if(busy)return;setBusy(true);setError('');try{let next;try{next=await szApi('cofres/'+m.cofre.id+'/abrir',{method:'POST'})}catch(e){if(e.status!==409)throw e;next=await szApi('cofres/'+m.cofre.id,{fresh:true})}setChest(next);await show(chestSteps(next,config),{key:'cofre:'+m.cofre.id,persist:true})}catch(e){setError(e.message)}finally{setBusy(false)}}
 const reward=chest?.contenido||{},inventory=reward.inventario||{},opened=chest?.abierto||m.cofre?.abierto
 return <section className="sv-screen sv-exp-match-finish"><LatidoBackdrop tint={won?'#FEEDD1':'#DFE7FC'} deco/><div className="sv-exp-finish-hero"><Icono nombre={won?'trofeo':'pasaporte'} size={52}/><h1>{won?'¡Victoria!':m.ganador?'Esta vez no':'Partida terminada'}</h1><p>{m.motivoFin==='sellos'&&won?'Has llenado tu pasaporte antes que '+m.rival?.apodo:m.motivoFin==='plazo'?'El plazo del turno ha terminado.':m.motivoFin==='rendicion'?'La partida ha terminado por abandono.':m.motivoFin==='rondas'?'Fin de las '+m.rondasMax+' rondas.':'Pasaporte completo.'}</p></div><div className="sv-content"><div className="sv-exp-finish-players">{[{id:player.jugador_id,apodo:'Tú',color:player.color,sellos:m.tusSellos},{id:m.rival?.id||m.rival?.jugador_id,apodo:m.rival?.apodo||'Tu rival',color:m.rival?.color,sellos:m.susSellos}].map((p,i)=><div key={i}><Avatar id={p.id} name={i===0?player.apodo:p.apodo} color={p.color}/><b>{p.apodo} · {p.sellos.length}</b><Stamps categories={config.categorias} owned={p.sellos}/></div>)}</div><Card className="sv-exp-final-summary"><h2>Lo que te llevas</h2><Earnings value={m.premio}/>{won&&config.ligas?.puntos?.partidaGanada>0&&<p><Icono nombre="pradera"/> +{config.ligas.puntos.partidaGanada} puntos de liga</p>}<ExperienceNoticeList items={items}/>{m.cofre&&<><div className="sv-exp-chest-row"><Icono nombre="cofre" size={38}/><span><b>{opened?'Cofre de victoria, abierto':'Cofre de victoria'}</b>{!opened&&<small>Monedas, un sobre y un comodín</small>}</span>{!opened&&<button disabled={busy} onClick={openChest}>Abrir</button>}</div>{opened?<><Earnings value={reward}/><div className="sv-chips">{Object.entries(inventory).filter(([,n])=>n>0).map(([id,n])=><span className="sv-chip" key={id}><Icono nombre={id==='sobres'?'sobre':id==='escudos'?'escudo':{salta:'cambiar',tiempo:'mas15'}[id]||id}/>{n} {id==='sobres'?'sobre':config.comodines.find(c=>c.id===id)?.nombre||'escudo'}</span>)}</div>{((player.inventario?.sobres||0)>0)&&<button className="sv-exp-pack-link" disabled={pack.busy} onClick={pack.open}><Icono nombre="sobre"/>Tu sobre te espera en Inicio · Abrir ahora ›</button>}</>:<p className="sv-exp-final-note">Lo de dentro es tuyo aunque no lo abras ahora.</p>}</>}</Card>
 {won&&turn?<Button to={'/suizamente/partida/'+turn.id}>Sigue: tu turno contra {turn.rival.apodo}</Button>:<Button disabled={busy} onClick={rematch}>{m.rival?'Revancha':'Otra partida'}</Button>}<div className="sv-exp-final-secondary">{won&&turn?<Button tone="quiet" disabled={busy} onClick={rematch}>Revancha</Button>:<Button tone="quiet" to="/suizamente/nueva">Otra partida</Button>}<Button tone="quiet" to="/suizamente">Inicio</Button><Button tone="quiet" onClick={onShare}><Icono nombre="compartir"/>Compartir</Button>{config.apiVersion>=17&&m.rival&&won&&<><Button tone="quiet" to={'/suizamente/ataque/'+m.id}>Atacar ahora</Button><Button tone="quiet" to="/suizamente?terminadas=1">Atacar después</Button></>}</div>{(error||pack.error)&&<p className="sv-error" role="alert">{error||pack.error}</p>}</div></section>
}
