import {Link} from 'react-router-dom'
import {useSv} from './Context'
import {useData} from './useData'
import {Header,Wallet,Button,Avatar} from './Shared'
import {Icono,Sello} from './Icono'
import {NewGame} from './Lobby'
import {timeLeft} from '../../../lib/suizamenteV2'
import {modeChip,modeDescription,modesPageEnabled} from '../../../lib/suizamenteModes'
import './modePage.css'

export function useModePage(){const {config}=useSv();return useData('modos/pagina',{enabled:modesPageEnabled(config),refreshMs:15000,reuseCached:true})}
export function NewGamePage(){const {config}=useSv();return modesPageEnabled(config)?<ModePage/>:<NewGame/>}
const badgeLabel=m=>m.globo==='!'?'Sin resolver':m.globo>0?m.globo+' '+(m.globo===1?'reto por jugar':'retos por jugar'):''
function ModeBadge({mode}){return mode.globo?<i className="sv-mode-badge" aria-hidden="true">{mode.globo}</i>:null}
function SoloTile({mode:m}){const chip=modeChip(m),description=modeDescription(m);return <Link className={'sv-mode-tile '+m.id} to={m.to} aria-label={m.nombre+': '+description+'. '+(chip||'')+(badgeLabel(m)?'. '+badgeLabel(m):'')}><Icono nombre={m.icono} size={40}/><span className="sv-mode-copy"><b>{m.nombre}</b><small>{description}</small>{chip&&<em className={chip==='Nuevo'?'new':''}>{chip}</em>}</span><ModeBadge mode={m}/></Link>}
function ModePage(){
 const {config}=useSv(),{data,error,reload}=useModePage()
 return <section className="sv-screen sv-mode-page"><Header title="Nueva partida" backTo="/suizamente" right={<Wallet/>}/>
  <section className="sv-mode-roulette" aria-labelledby="sv-mode-roulette-title"><span className="sv-mode-wheel" aria-hidden="true"><Icono nombre="ruleta" size={148}/></span><span className="sv-mode-main-chip">El modo principal</span><h2 id="sv-mode-roulette-title">Ruleta</h2><p>1 contra 1 por turnos. Gira, acierta y consigue los 6 sellos.</p><div className="sv-mode-seals" aria-hidden="true">{config.categorias.map(c=><Sello key={c.id} categoria={c.id} conseguido size={30}/>)}</div><Button to="/suizamente/nueva/ruleta" className="sv-button sv-mode-choose">Elegir rival</Button><small>Con amigos, por enlace o al azar</small></section>
  {!data&&!error&&<p className="sv-mode-loading" role="status">Cargando tus modos…</p>}{error&&<div className="sv-mode-error" role="alert"><p>{error}</p><button className="sv-text-button" onClick={reload}>Reintentar</button></div>}
  {!!data?.solo.length&&<section className="sv-mode-section" aria-labelledby="sv-mode-solo"><div className="sv-mode-section-title"><h2 id="sv-mode-solo">Para jugar solo</h2><span>Sin esperar a nadie</span></div><div className={'sv-mode-grid'+(data.solo.length%2?' odd':'')}>{data.solo.map(m=><SoloTile key={m.id} mode={m}/>)}</div></section>}
  {!!data?.paraDos.length&&<section className="sv-mode-section" aria-labelledby="sv-mode-two"><div className="sv-mode-section-title"><h2 id="sv-mode-two">Para dos</h2><span>También 1 contra 1</span></div>{data.paraDos.map(m=><article key={m.id} className="sv-mode-duo"><div className="sv-mode-duo-head"><span className="sv-mode-duo-icon"><Icono nombre={m.icono} size={42}/><ModeBadge mode={m}/></span><span className="sv-mode-copy"><h3>{m.nombre}</h3><small>{modeDescription(m)}</small></span><Link className="sv-mode-play" to={m.to} aria-label={'Retar en '+m.nombre}>Retar</Link></div>{m.retos.map(r=><div className="sv-mode-challenge" key={r.id}><Avatar id={r.persona.id} name={r.persona.apodo} color={r.persona.color} photo={r.persona.foto}/><span><b>{r.persona.apodo} te ha retado</b><small>Quedan {timeLeft(r.caduca,Date.parse(data.servidorAhora))}</small></span><Link className="sv-mode-play" to={r.to} aria-label={'Jugar el reto de '+r.persona.apodo}>Jugar</Link></div>)}</article>)}</section>}
 </section>
}
