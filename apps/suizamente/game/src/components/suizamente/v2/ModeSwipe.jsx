import {useEffect,useLayoutEffect,useRef} from 'react'

const clamp=n=>Math.max(0,Math.min(1,n))
export function ModeSwipe({axis,labels,disabled,reduced,onAnswer,resetKey,children}){
 const host=useRef(null),gesture=useRef(null),elements=useRef(null),locked=useRef(false),blockedUntil=useRef(0),timer=useRef(null),finishAnimation=useRef(null),latest=useRef(null)
 latest.current={axis,labels,disabled,reduced,onAnswer}
 function transition(ms=0,easing='ease-out'){
  const n=elements.current;if(!n)return
  for(const el of [n.card,n.shade,...n.lights,...n.stamps,...n.words,n.or,...n.backs,...n.tints,n.status].filter(Boolean))el.style.transition=ms?`transform ${ms}ms ${easing}, opacity ${ms}ms ${easing}`:'none'
 }
 function stack(p){
  const n=elements.current
  n?.backs.forEach((el,i)=>{const back=el.classList.contains('back-2');el.style.transform=`translateY(${(back?14:7)-7*p}px) scale(${(back ? 0.88 : 0.94)+.06*p})`;n.tints[i].style.opacity=String(back?1:1-p)})
 }
 function paint(d=0,other=0,armed=false){
  const n=elements.current;if(!n?.card)return
  const {axis,reduced,labels}=latest.current,p=clamp(Math.abs(d)/120),side=d<0?0:1
  host.current.dataset.side=p>0?String(side):''
  n.card.style.transform=reduced?'none':axis==='x'?`translate(${d}px, ${other*.15}px) rotate(${Math.max(-20,Math.min(20,d*.06))}deg)`:`translateY(${d*.8}px) scale(${1+.03*p})`
  n.shade.style.opacity=String(p)
  n.lights.forEach((el,i)=>{el.style.opacity=i===side?String(p):'0'})
  n.stamps.forEach((el,i)=>{el.style.opacity=i===side?String(p):'0';el.style.transform=`rotate(${i===0?12:-12}deg) scale(${reduced?1:.8+.2*p})`})
  n.words.forEach((el,i)=>{el.style.opacity=i===side?String(p):'0'})
  if(n.or)n.or.style.opacity=String(Math.max(0,1-3*p))
  stack(reduced?0:p)
  n.buttons.forEach((el,i)=>{if(armed)el.dataset.swipeState=i===side?'on':'off';else delete el.dataset.swipeState})
  const message=armed?'Suelta para decir «'+labels[side]+'»':''
  if(n.status.textContent!==message)n.status.textContent=message
  n.status.style.opacity=armed?'1':'0'
 }
 function reset(){
  clearTimeout(timer.current);gesture.current?.remove();gesture.current=null;locked.current=false
  transition();if(elements.current?.card)elements.current.card.style.opacity='1'
  paint();if(host.current){delete host.current.dataset.dragging;delete host.current.dataset.flying}
 }
 useLayoutEffect(()=>{
  elements.current={card:host.current.querySelector('[data-swipe-card]'),shade:host.current.querySelector('.sv-swipe-shade'),lights:[...host.current.querySelectorAll('.sv-swipe-light')],stamps:[...host.current.querySelectorAll('.sv-solo-stamp')],words:[...host.current.querySelectorAll('.sv-swipe-word')],or:host.current.querySelector('.sv-solo-or'),backs:[...host.current.querySelectorAll('.sv-swipe-back')],tints:[...host.current.querySelectorAll('.sv-swipe-back>span')],buttons:[...host.current.querySelectorAll('.sv-solo-answer-buttons button')],status:host.current.querySelector('.sv-mode-release')}
  reset()
 },[resetKey])
 useEffect(()=>()=>{gesture.current?.remove();clearTimeout(timer.current);finishAnimation.current?.()},[])
 useEffect(()=>{if(disabled&&!locked.current)reset()},[disabled])
 useEffect(()=>{
  const key=e=>{const p=latest.current;if(p.disabled||locked.current||document.querySelector('[role="dialog"]')||e.altKey||e.ctrlKey||e.metaKey)return;const values=p.axis==='x'?{ArrowLeft:0,ArrowRight:1}:{ArrowUp:0,ArrowDown:1};if(values[e.key]!==undefined){e.preventDefault();p.onAnswer(values[e.key])}}
  document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)
 },[])
 function down(event){
  const root=host.current,p=latest.current
  if(event.isTrusted&&!locked.current)blockedUntil.current=0
  if(p.disabled||locked.current||gesture.current||event.isPrimary===false||event.button!==0||!elements.current.card)return
  if(event.clientX<16||event.clientX>window.innerWidth-16)return
  clearTimeout(timer.current);transition();root.dataset.dragging=''
  const g={id:event.pointerId,x:event.clientX,y:event.clientY,d:0,other:0,lastD:0,lastT:event.timeStamp,velocity:0,decided:false,vibrated:false}
  const remove=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);delete root.dataset.dragging}
  g.remove=remove;gesture.current=g
  function move(e){
   if(e.pointerId!==g.id)return
   const dx=e.clientX-g.x,dy=e.clientY-g.y,along=p.axis==='x'?dx:dy,across=p.axis==='x'?dy:dx
   if(!g.decided){
    if(Math.hypot(dx,dy)<10)return
    if(Math.abs(along)<Math.abs(across)){blockedUntil.current=Date.now()+400;remove();gesture.current=null;return}
    if(Math.abs(along)<10)return
    g.decided=true;try{root.setPointerCapture(g.id)}catch{/* Optional when the browser has already cancelled the pointer. */}
   }
   if(e.cancelable)e.preventDefault()
   const elapsed=e.timeStamp-g.lastT
   if(elapsed>0){g.velocity=.7*(along-g.lastD)/elapsed+.3*g.velocity;g.lastD=along;g.lastT=e.timeStamp}
   g.d=along;g.other=across
   g.armed=Math.abs(along)>=120
   if(g.armed&&!g.vibrated){try{navigator.vibrate?.(10)}catch{/* Optional haptic feedback. */}g.vibrated=true}
   paint(along,across,g.armed)
  }
  function end(e,cancelled){
   if(e.pointerId!==g.id)return
   remove();gesture.current=null
   if(root.hasPointerCapture(g.id))root.releasePointerCapture(g.id)
   if(!g.decided)return
   blockedUntil.current=Date.now()+400
   const flick=Math.abs(g.d)>24&&Math.abs(g.velocity)>.5&&Math.sign(g.velocity)===Math.sign(g.d)
   if(cancelled||!g.armed&&!flick){transition(200);paint();timer.current=setTimeout(()=>transition(),200);return}
   if(!g.vibrated){try{navigator.vibrate?.(10)}catch{/* Optional haptic feedback. */}}
   locked.current=true;root.dataset.flying='';transition(300,'cubic-bezier(.45,0,.9,.55)')
   const n=elements.current,sign=Math.sign(g.d),side=g.d<0?0:1
   if(p.reduced)n.card.style.opacity='0'
   else n.card.style.transform=p.axis==='x'?`translate(${sign*(root.closest('.sv-solo-game').clientWidth+160)}px, ${g.other*.15+60}px) rotate(${sign*28}deg)`:`translateY(${sign*root.closest('.sv-solo-game').clientHeight}px) scale(1.03)`
   n.shade.style.opacity='0';n.lights.forEach(el=>{el.style.opacity='0'});n.status.style.opacity='0';stack(p.reduced?0:1)
   const animation=new Promise(resolve=>{finishAnimation.current=resolve;timer.current=setTimeout(()=>{finishAnimation.current=null;resolve()},300)})
   Promise.resolve(p.onAnswer(side,animation)).finally(()=>{if(host.current)reset()})
  }
  const up=e=>end(e,false),cancel=e=>end(e,true)
  window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel)
 }
 return <div ref={host} className={'sv-mode-swipe axis-'+axis+(reduced?' reduced':'')} onPointerDown={down} onDragStart={e=>e.preventDefault()} onClickCapture={e=>{if(Date.now()<blockedUntil.current){e.preventDefault();e.stopPropagation()}}}>
  <div className="sv-swipe-shade" aria-hidden="true"/><div className="sv-swipe-light light-0" aria-hidden="true"/><div className="sv-swipe-light light-1" aria-hidden="true"/>
  {children}<div className="sv-mode-release" role="status" aria-live="polite" aria-atomic="true"/>
 </div>
}
export function SwipeStack({children}){return <div className="sv-swipe-stack"><div className="sv-swipe-back back-2" aria-hidden="true"><span/></div><div className="sv-swipe-back back-1" aria-hidden="true"><span/></div>{children}</div>}
