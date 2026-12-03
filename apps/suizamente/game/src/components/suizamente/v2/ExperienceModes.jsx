import {useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {Icono} from './Icono'
import './experience.css'
const descriptions={minuto:'Acierta todo lo que puedas en 60 s',wortli:'Adivina una palabra en alemán o suizo alemán',misterio:'Descúbrelo con pistas',espejo:'Las mismas preguntas que tu rival'}
const modeChip=m=>['verdadero','masmenos'].includes(m.id)?(m.nuevo?'Nuevo':''):m.id==='wortli'?'Letra a letra':m.id==='espejo'&&(!m.linea||m.linea==='Las mismas preguntas, cuando quieras')?'Sin turnos':m.linea
export function ExperienceModes({modes,title=true}){
 const [index,setIndex]=useState(0),row=useRef(null),items=modes.some(m=>['wortli','verdadero','masmenos'].includes(m.id))?[...modes].sort((a,b)=>['minuto','verdadero','masmenos','wortli','misterio','espejo'].indexOf(a.id)-['minuto','verdadero','masmenos','wortli','misterio','espejo'].indexOf(b.id)):modes
 if(!items.length)return null
 const scrolling=items.length>=3
 return <section className="sv-mj-now sv-exp-now" aria-label="Juega ahora">{title&&<div className="sv-mj-section-title"><h2>Juega ahora</h2><span>Sin esperar a nadie</span></div>}<div ref={row} className={'sv-exp-modes '+(scrolling?'carousel':items.length===2?'pair':'single')} onScroll={()=>{const width=row.current.firstElementChild?.getBoundingClientRect().width||150;setIndex(Math.round(row.current.scrollLeft/(width+10)))}}>{items.map(m=><Link key={m.id} className={'sv-exp-mode '+m.id} to={m.to}><Icono nombre={m.icono} size={30}/><span><b>{m.nombre}</b><small>{['verdadero','masmenos'].includes(m.id)?m.linea:descriptions[m.id]}</small>{modeChip(m)&&<em title={modeChip(m)}>{modeChip(m)}</em>}</span>{!!m.globo&&<i>{m.globo}</i>}{items.length===1&&<strong>Jugar ›</strong>}</Link>)}</div>{scrolling&&<div className="sv-exp-carousel-dots" aria-hidden="true">{items.map((m,i)=><i key={m.id} className={i===Math.min(index,items.length-1)?'active':''}/>)}</div>}</section>
}
