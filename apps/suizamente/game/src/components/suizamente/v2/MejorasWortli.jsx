import {useEffect,useRef,useState} from 'react'
import {useSv} from './Context'
import {Button,Card,Sheet} from './Shared'
import {Icono} from './Icono'
import {MejoraPage,MejoraError,MejoraLoading} from './MejorasShared'
import {szApi,szKey} from '../../../lib/suizamenteV2'
import './wortli.css'

const keyboard=['QWERTZUIOPÜ','ASDFGHJKLÖÄ','YXCVBNM']
const language=id=>id==='aleman'?'Alemán':'Suizo alemán'
function Language({id}){return <span className={'sv-wt-language '+(id==='aleman'?'german':'swiss')}>{language(id)}</span>}
function Explanation({rules,onStart,playing,busy}){return <><div className="sv-wt-explanation"><div className="sv-wt-demo" role="img" aria-label="Ejemplo: una palabra de siete letras, con I, E, L e I descubiertas">{['','I','','','E','L','I'].map((l,i)=><span key={i}>{l}</span>)}</div><h2>Adivina la palabra en alemán o en suizo alemán</h2><p>Cada palabra empieza con un bote de <b>{rules.bote} monedas</b>. Lo que no gastes en fallos y pistas, te lo llevas.</p></div><p>Las palabras van mezcladas. Cada una lleva su etiqueta: <Language id="aleman"/> o <Language id="suizo-aleman"/>.</p><section><h2>Cómo se juega</h2><ol className="sv-wt-steps"><li><b>Toca letras</b><span>Acertar es gratis. Fallar cuesta {rules.fallo} del bote.</span></li><li><b>Pide una casilla si te atascas</b><span>Cuesta el bote inicial entre sus letras, redondeado hacia arriba. Las palabras largas tienen pistas más baratas.</span></li><li><b>Resuelve y llévate el bote</b><span>Si se acaba, pierdes esa palabra. Nunca pierdes monedas tuyas.</span></li></ol></section><Button disabled={busy} onClick={onStart}>{playing?'Volver a la palabra':<>▶︎ Empezar · bote <Icono nombre="moneda"/>{rules.bote}</>}</Button><p className="sv-wt-note">Las {rules.palabrasConPremioAlDia} primeras palabras resueltas del día dan monedas y {rules.xp} XP. Puedes volver a ver esta explicación con «?».</p></>}
export function Wortli(){
 const {config}=useSv(),[state,setState]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[help,setHelp]=useState(false),[picking,setPicking]=useState(false),[solve,setSolve]=useState(false),[answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(''),pending=useRef(false),entry=useRef(szKey()),alive=useRef(true)
 useEffect(()=>{alive.current=true;szApi('mejoras/wortli/entrar',{method:'POST',body:{clave:entry.current}}).then(d=>{if(alive.current)setState(d)}).catch(e=>{if(alive.current)setError(e.message)});return()=>{alive.current=false}},[])
 async function begin(){if(pending.current)return;pending.current=true;setBusy(true);setError('');try{const d=await szApi('mejoras/wortli/empezar',{method:'POST',body:{clave:szKey()}});if(alive.current){setState(d);setHelp(false);setFeedback('');setPicking(false)}}catch(e){setError(e.message)}finally{pending.current=false;setBusy(false)}}
 async function act(action,args={}){
  if(pending.current||!state?.id||state.estado!=='jugando')return
  pending.current=true;setBusy(true);setError('')
  try{const d=await szApi('mejoras/wortli/'+state.id+'/'+action,{method:'POST',body:{...args,clave:szKey(),version:state.version}});if(alive.current){setState(d);setPicking(false);setSolve(false);setAnswer('');setFeedback(action==='resolver'&&d.estado==='jugando'?'No es esa palabra. −'+d.coste+' del bote':d.coste?'−'+d.coste+' del bote':action==='letra'?'Letra acertada':'Pista descubierta')}}catch(e){if(alive.current){setError(e.message);if(e.status===409)try{setState(await szApi('mejoras/wortli/'+state.id,{fresh:true}))}catch{/* Keep the retry available. */}}}finally{pending.current=false;if(alive.current)setBusy(false)}
 }
 useEffect(()=>{const press=e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||help||solve||state?.estado!=='jugando'||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const letter=e.key.toLocaleUpperCase('de-CH');if(/^[A-ZÄÖÜ]$/.test(letter)&&!state.probadas.includes(letter)){e.preventDefault();act('letra',{letra:letter})}};window.addEventListener('keydown',press);return()=>window.removeEventListener('keydown',press)},[state,help,solve])
 const rules=state?.reglas||config.mejoras.wortli,explanation=help||state?.explicacion,playing=state?.estado==='jugando',won=state?.estado==='resuelta'
 const right=<button type="button" className="sv-icon-button" aria-label="Cómo se juega a Wörtli" onClick={()=>setHelp(true)}>?</button>
 return <MejoraPage title="Wörtli" back="/suizamente" right={right} className="sv-wortli">
  {!state&&!error&&<MejoraLoading/>}
  {explanation?<Explanation rules={rules} busy={busy} playing={!!state?.id} onStart={()=>state?.id?setHelp(false):begin()}/>:state?.id&&<>
   <div className="sv-wt-top"><span>Con premio hoy: {Math.min(state.premiadasHoy,rules.palabrasConPremioAlDia)} de {rules.palabrasConPremioAlDia}</span></div>
   {playing?<>
    <div className="sv-wt-pot"><strong><Icono nombre="moneda" size={30}/>{state.bote}<small>de {rules.bote}</small></strong><span>Bote de esta palabra</span><progress aria-label="Bote de esta palabra" value={state.bote} max={rules.bote}/></div>
    <div className="sv-wt-word-label"><span className="sv-wt-emoji" data-sz-content>{state.emoji}</span><Language id={state.idioma}/><small>{state.letras} letras</small></div>
    <div className={'sv-wt-cells'+(picking?' picking':'')} aria-label="Casillas de la palabra">{state.casillas.map((letter,i)=><button type="button" key={i} disabled={!picking||!!letter||busy} onClick={()=>act('casilla',{posicion:i})} aria-label={'Casilla '+(i+1)+(letter?': '+letter:'. Sin descubrir'+(picking?'. Descubrir por '+state.costeCasilla+' monedas del bote':''))}>{letter||''}</button>)}</div>
    <p className="sv-wt-wrong">Fallos: {state.probadas.filter(l=>!state.casillas.includes(l)).join(' ')||'—'} <small>· cada uno −{rules.fallo}</small></p>
    {picking&&<p className="sv-wt-note" role="status">Elige la casilla que quieres descubrir.</p>}
    <div className="sv-wt-hints"><button type="button" disabled={busy} aria-pressed={picking} onClick={()=>setPicking(v=>!v)}>Una casilla<small>−{state.costeCasilla} · {rules.bote} ÷ {state.letras} letras</small></button><button type="button" disabled={busy||state.significadoComprado} onClick={()=>act('significado')}>Qué significa<small>{state.significadoComprado?'Descubierto':'−'+rules.significado}</small></button></div>
    {state.significadoComprado&&<p className="sv-wt-meaning" data-sz-content>{state.significado}</p>}
    <div className="sv-wt-keyboard" aria-label="Teclado suizo QWERTZ">{keyboard.map(row=><div key={row}>{[...row].map(letter=>{const tried=state.probadas.includes(letter),hit=state.casillas.includes(letter);return <button type="button" key={letter} className={tried?hit?'hit':'miss':''} disabled={busy||tried} aria-label={letter+(tried?hit?', acertada':', no está en la palabra':'')} onClick={()=>act('letra',{letra:letter})}>{letter}</button>})}</div>)}</div>
    <div className="sv-wt-actions"><Button tone="quiet" disabled={busy} onClick={()=>act('rendir')}>Me rindo</Button><Button disabled={busy} onClick={()=>setSolve(true)}>Resolver</Button></div>
   </>:<>
    <div className={'sv-wt-finish'+(won?' won':' lost')}><Icono nombre={won?'check':'wortli'} size={46}/><h2>{won?'¡Palabra resuelta!':state.estado==='rendida'?'Otra palabra te espera':'Se ha acabado el bote'}</h2><span className="sv-wt-emoji" data-sz-content>{state.emoji}</span><Language id={state.idioma}/><div className="sv-wt-answer" aria-label={state.palabra}>{[...state.palabra.toLocaleUpperCase('de-CH')].map((l,i)=><span className={!won&&!state.casillas[i]?'missing':''} key={i}>{l}</span>)}</div><b data-sz-content>{state.significado}</b><p data-sz-content>{state.dato}</p></div>
    {won?<Card className="sv-wt-account"><h2>Tu bote</h2><p>{rules.bote} − {state.fallos} fallos × {rules.fallo} − {state.pistasCasillas} casillas × {state.costeCasilla}{state.significadoComprado?' − '+rules.significado+' de significado':''}{state.resolverFallos?' − '+state.resolverFallos+' intentos × '+rules.resolverMal:''} = <b>{state.bote}</b></p>{state.premio?.monedas!==undefined?<strong><Icono nombre="moneda"/> +{state.premio.monedas} <Icono nombre="xp"/> +{state.premio.xp} XP</strong>:<p>Hoy ya has recibido los {rules.palabrasConPremioAlDia} premios. Puedes seguir jugando sin premio.</p>}</Card>:<Card><p>Esta vez no te llevas monedas, y no pierdes ninguna tuya.</p></Card>}
    {state.porcentaje!==null&&<p className="sv-wt-note">El {state.porcentaje} % resolvió esta palabra.</p>}
    <Button disabled={busy} onClick={begin}>▶︎ Otra palabra · bote <Icono nombre="moneda"/>{rules.bote}</Button><Button tone="quiet" to="/suizamente">Volver a Inicio</Button>
   </>}
   <span className="sv-wt-note" role="status" aria-live="polite">{feedback}</span>
  </>}
  <MejoraError error={error} retry={state?.id?async()=>{try{setState(await szApi('mejoras/wortli/'+state.id,{fresh:true}));setError('')}catch(e){setError(e.message)}}:begin}/>
  {solve&&<Sheet title="Resolver la palabra" onClose={()=>setSolve(false)}><form onSubmit={e=>{e.preventDefault();act('resolver',{palabra:answer})}}><label>La palabra<input autoFocus value={answer} onChange={e=>setAnswer(e.target.value)} maxLength={rules.letrasMax*2} autoComplete="off" autoCapitalize="none" spellCheck={false}/></label><p>Mayúsculas y espacios no cuentan; Ä, Ö y Ü sí. Fallar cuesta {rules.resolverMal} del bote.</p><Button disabled={busy||!answer.trim()} onClick={()=>act('resolver',{palabra:answer})}>Comprobar</Button></form></Sheet>}
 </MejoraPage>
}
