import {Button} from './Shared'
import {Icono} from './Icono'

// Original drawing from mejoras.html, including Suizamente's own coin.
export function CoinBag({remaining,initial,burst,reduced=false,result=false}){
 return <div className={'sv-wt-bag'+(result?' result':'')+(remaining===0?' empty':'')} role="status" aria-live="polite" aria-atomic="true" aria-label={result?'Conseguiste '+remaining+' monedas':'Quedan '+remaining+' de '+initial+' monedas en la bolsa'}>
  <span className="sv-wt-bag-drawing">
   <img src="/suizamente-assets/wortli/bolsa.svg" width="116" height="116" alt="" aria-hidden="true"/>
   {burst?.amount>0&&<span key={burst.id} className="sv-wt-burst" aria-hidden="true">
    {!reduced&&Array.from({length:Math.min(burst.amount,3)},(_,i)=><span className="sv-wt-flying-coin" key={i} style={{'--coin-x':[-34,2,34][i]+'px','--coin-rotation':[-40,20,45][i]+'deg',animationDelay:i*.08+'s'}}><Icono nombre="moneda" size={22}/></span>)}
    <b className="sv-wt-cost">−{burst.amount}</b>
   </span>}
  </span>
  <strong><Icono nombre="moneda" size={result?36:28}/>{remaining}</strong>
  {!result&&<small>quedan en la bolsa, de {initial}</small>}
 </div>
}

export function BagExplanation({rules,onStart,playing,busy,Language}){
 return <>
  <div className="sv-wt-explanation">
   <CoinBag remaining={rules.bolsa} initial={rules.bolsa}/>
   <h2>Adivina la palabra en alemán o en suizo alemán</h2>
   <p>Cada palabra trae una bolsa con <Icono nombre="moneda"/> {rules.bolsa}. Los fallos y las pistas sacan monedas de la bolsa; las que queden son tuyas.</p>
  </div>
  <p>Las palabras van mezcladas. Cada una lleva su etiqueta: <Language id="aleman"/> o <Language id="suizo-aleman"/>.</p>
  <section><h2>Cómo se juega</h2><ol className="sv-wt-steps">
   <li><b>Toca letras</b><span>Acertar es gratis. Cada fallo saca <Icono nombre="moneda"/> {rules.fallo} de la bolsa.</span></li>
   <li><b>Pide una casilla si te atascas</b><span>Saca la bolsa inicial entre sus letras, redondeado hacia arriba. Las palabras largas tienen pistas más baratas.</span></li>
   <li><b>Resuelve y llévate la bolsa</b><span>Lo que quede es tuyo, más {rules.xp} XP. Si la bolsa se vacía o te rindes, recibes {rules.xpPerdida} XP por jugar.</span></li>
  </ol></section>
  <Button disabled={busy} onClick={onStart}>{playing?'Volver a la palabra':'▶︎ Empezar'}</Button>
  <p className="sv-wt-note">Esta explicación solo sale la primera vez. Vuelve a verla con el «?» de la partida. Nunca pierdes monedas tuyas.</p>
 </>
}

export function BagResult({state,rules,burst,reduced}){
 const won=state.estado==='resuelta',coins=state.premio?.monedas??0
 return <section className="sv-wt-bag-result" aria-labelledby="sv-wt-conseguiste">
  <h2 id="sv-wt-conseguiste">Conseguiste</h2>
  <CoinBag remaining={coins} initial={rules.bolsa} burst={burst} reduced={reduced} result/>
  <div className="sv-wt-bag-summary"><span><Icono nombre="xp"/> +{state.premio?.xp??0} XP</span>
   {won?<p>{rules.bolsa} − {state.fallos} fallos{rules.fallo!==1?' × '+rules.fallo:''}{state.pistasCasillas>0?' − '+state.pistasCasillas+' casilla'+(state.pistasCasillas===1?'':'s')+' ('+state.costeCasilla+')':''}{state.significadoComprado?' − significado ('+rules.significado+')':''}{state.resolverFallos>0?' − '+state.resolverFallos+' intento'+(state.resolverFallos===1?'':'s')+' ('+rules.resolverMal+')':''}{coins!==state.bolsa?' · premio disponible hoy: '+coins:''}</p>:<p>por jugar · nunca pierdes monedas tuyas</p>}
  </div>
 </section>
}
