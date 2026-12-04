/* global ResizeObserver, MutationObserver */
import {useLayoutEffect} from 'react'
export function useNavigationClearance(ref,active){
 useLayoutEffect(()=>{
  const nav=ref.current,root=nav?.closest('.sv-root');if(!root)return
  const observed=new Set(),observer=new ResizeObserver(measure)
  function measure(){
   const elements=[nav,nav.querySelector('.sv-nav-pill'),nav.querySelector('.sv-nav-icon.home'),root.querySelector('.sv-install-banner')].filter(el=>el?.getClientRects().length)
   for(const el of elements)if(!observed.has(el)){observed.add(el);observer.observe(el,{box:'border-box'})}
   // One extra pixel keeps the 16 px gap when browsers round scroll offsets.
   const top=Math.min(...elements.map(el=>el.getBoundingClientRect().top)),space=Math.ceil(Math.max(0,window.innerHeight-top)+17)+'px'
   if(root.style.getPropertyValue('--sv-bottom-clearance')!==space)root.style.setProperty('--sv-bottom-clearance',space)
  }
  measure();const changes=new MutationObserver(measure);changes.observe(root,{childList:true});window.addEventListener('resize',measure);nav.addEventListener('transitionend',measure)
  return()=>{observer.disconnect();changes.disconnect();window.removeEventListener('resize',measure);nav.removeEventListener('transitionend',measure);root.style.removeProperty('--sv-bottom-clearance')}
 },[ref,active])
}
