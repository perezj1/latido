import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {useSv} from './Context'
import {Button,Card} from './Shared'
import {Icono} from './Icono'
import {FactCard,ShareSheet,storyData} from './Sharing'
import './dayResult.css'

// The next Zurich midnight, including the short/long days when clocks change.
export function hoursUntilTomorrow(now=new Date()){
 const parts=date=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date).map(p=>[p.type,p.value]))
 const p=parts(now),target=Date.UTC(+p.year,+p.month-1,+p.day+1)
 let midnight=target
 for(let i=0;i<3;i++){const z=parts(new Date(midnight)),local=Date.UTC(+z.year,+z.month-1,+z.day,+z.hour,+z.minute,+z.second);midnight+=target-local}
 return Math.max(1,Math.ceil((midnight-now.getTime())/3600000))
}
function ResultBreakdown({data,minimum}){
 const [tab,setTab]=useState('pais'),labels={menos1:'Menos de 1 año','1a3':'De 1 a 3 años','3a10':'De 3 a 10 años',mas10:'Más de 10 años'}
 const country=code=>{try{return new Intl.DisplayNames(['es'],{type:'region'}).of(code)}catch{return code}}
 // Groups are already privacy-filtered by the existing server query.
 return <Card className="sv-day-breakdown"><h2>Quienes eligieron lo mismo</h2><div className="sv-tab-pills" role="tablist" aria-label="Desglose de votos" onKeyDown={e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?'pais':e.key==='End'?'anos':tab==='pais'?'anos':'pais';setTab(next);e.currentTarget.querySelector('#sv-day-tab-'+next).focus()}}>{[['pais','País'],['anos','Años en Suiza']].map(([id,label])=><button type="button" role="tab" key={id} id={'sv-day-tab-'+id} aria-selected={tab===id} aria-controls={'sv-day-groups-'+id} tabIndex={tab===id?0:-1} onClick={()=>setTab(id)}>{label}</button>)}</div>{['pais','anos'].map(id=><div key={id} role="tabpanel" id={'sv-day-groups-'+id} aria-labelledby={'sv-day-tab-'+id} hidden={tab!==id}><ul>{(data?.[id]||[]).map(g=><li key={g.grupo}><div><b>{id==='pais'?country(g.grupo):labels[g.grupo]||g.grupo}</b><strong>{g.pct} %</strong></div><div className="sv-day-bar" aria-hidden="true"><i style={{width:g.pct+'%'}}/></div></li>)}</ul></div>)}<p>Solo salen los grupos con {minimum} votos o más.</p></Card>
}
export function DayResult({data,busy,error,reload,vote}){
 const {player,config}=useSv(),result=data.resultado,minimum=config.minimoVotosParaPorcentajes,[sharing,setSharing]=useState(false),[hours,setHours]=useState(hoursUntilTomorrow)
 useEffect(()=>{const timer=setInterval(()=>setHours(hoursUntilTomorrow()),60000);return()=>clearInterval(timer)},[])
 const visible=result.total>=minimum&&result.pct!=null&&Array.isArray(result.porcentajes),first=result.total===1,pcts=result.porcentajes||[],max=Math.max(...pcts),tied=visible&&result.pct===max&&pcts.filter(n=>n===max).length>1
 const headline=visible?tied?'¡Empate!':result.mayoria?'¡Eres mayoría!':'Eres minoría':first?'¡Primer voto!':'Tu voto cuenta'
 return <section className="sv-screen sv-day answered sv-day-result"><header className="sv-day-result-header"><Link to="/suizamente" aria-label="Volver">←</Link><h1>Pregunta del día</h1>{data.premio&&<span className="sv-day-reward" aria-label={'Premio de hoy: '+data.premio.monedas+' monedas'}><Icono nombre="moneda" size={18}/>+{data.premio.monedas}</span>}</header><div className="sv-content">
  <div className={'sv-day-summary '+(visible?'has-result':'few-votes')}><h2>{!visible&&first&&<Icono nombre="medalla-oro" size={28}/>} {headline}</h2>{visible?<><strong className="sv-day-percent">{result.pct} <small>%</small></strong><p>de los hispanohablantes en Suiza opina igual que tú</p></>:<p>{first?'Eres la primera persona en votar esta pregunta.':result.total+' personas ya han votado esta pregunta.'}</p>}</div>
  <Card className="sv-day-question-card"><span className="sv-day-question-label"><Icono nombre="pregunta" size={18}/>¿QUÉ PREFIERES?</span><h2 data-sz-content>{data.pregunta}</h2><ul className="sv-day-result-options" aria-label="Resultado de la votación">{data.opciones.map((option,i)=><li key={i} className={i===result.opcion?'own':''} aria-label={option.t+(i===result.opcion?'. Tu voto':'')+(visible?'. '+pcts[i]+' %':'')}><div><span data-sz-content>{option.e} {option.t}</span>{visible&&<strong>{pcts[i]} %</strong>}</div>{i===result.opcion&&<em><Icono nombre="check" size={14}/>Tu voto</em>}{visible&&<div className="sv-day-bar" aria-hidden="true"><i style={{width:pcts[i]+'%'}}/></div>}</li>)}</ul>{visible?<p className="sv-day-vote-total"><Icono nombre="amigos" size={18}/>{result.total} votos</p>:<div className="sv-day-progress"><p><Icono nombre="candado" size={16}/>El resultado sale con {minimum} votos</p><div className="sv-day-bar" role="progressbar" aria-label="Votos para ver el resultado" aria-valuenow={result.total} aria-valuemin={0} aria-valuemax={minimum}><i style={{width:Math.min(100,100*result.total/minimum)+'%'}}/></div><small>{result.total} de {minimum}</small></div>}</Card>
  <FactCard id={data.id} dato={result.dato} question={data.pregunta} guardada={result.guardada} gameResult/>
  {visible?<ResultBreakdown data={result.desglose} minimum={minimum}/>:<Card className="sv-day-locked"><Icono nombre="candado" size={24}/><span><b>Por país y por años en Suiza</b><small>Se ve cuando cada grupo tenga {minimum} votos</small></span></Card>}
  {error&&<p className="sv-error" role="alert">{error} <button className="sv-text-button" onClick={reload}>Reintentar</button></p>}
  <div className="sv-day-result-actions">{data.fecha&&!data.hecho&&<Button disabled={busy} onClick={()=>vote(result.opcion)}><Icono nombre="moneda"/>Recibir el premio de hoy</Button>}<Button onClick={()=>setSharing(true)}><Icono nombre="compartir"/>{visible?'Compartir el resultado':'Compartir para que voten'}</Button><Button tone="quiet" to={player?'/suizamente':'/suizamente/perfil/nuevo'}>{player?'Volver al inicio':'Crear mi perfil y guardar el premio'}</Button><p className="sv-day-tomorrow"><Icono nombre="tiempo" size={16}/>Mañana, otra pregunta · en {hours} h</p></div>
 </div>{sharing&&<ShareSheet data={storyData('dia',result)} onClose={()=>setSharing(false)}/>}</section>
}
