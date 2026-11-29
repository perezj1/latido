import {useEffect,useRef} from 'react'

export function useAlbumSwipe({index,total,onChange,onTap,blocked=false}){
 const start=useRef(null),suppress=useRef(0),pointers=useRef(new Set())
 useEffect(()=>{
  // Touch can emit its compatibility click after a card opens its portal.
  // Catch that single gesture at document level, including a retargeted backdrop.
  const down=()=>{suppress.current=0}
  const click=e=>{if(e.detail>0&&Date.now()<suppress.current){e.preventDefault();e.stopImmediatePropagation()}}
  document.addEventListener('pointerdown',down,true);document.addEventListener('click',click,true)
  return()=>{document.removeEventListener('pointerdown',down,true);document.removeEventListener('click',click,true)}
 },[])
 return {
  onPointerDownCapture(e){if(e.pointerType==='mouse')return;pointers.current.add(e.pointerId);start.current=!blocked&&pointers.current.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY}:null},
  onPointerCancelCapture(e){pointers.current.delete(e.pointerId);start.current=null},
  onPointerUpCapture(e){
   pointers.current.delete(e.pointerId)
   const first=start.current;start.current=null;if(!first||blocked||pointers.current.size||first.id!==e.pointerId)return
   const dx=e.clientX-first.x,dy=e.clientY-first.y
   if(Math.abs(dx)<12&&Math.abs(dy)<12&&onTap){suppress.current=Date.now()+500;onTap(e.target);return}
   if(Math.abs(dx)<56||Math.abs(dx)<Math.abs(dy)*1.5)return
   suppress.current=Date.now()+500
   onChange(Math.max(0,Math.min(total-1,index+(dx<0?1:-1))))
  },
  onClickCapture(e){if(e.detail>0&&Date.now()<suppress.current){e.preventDefault();e.stopPropagation()}}
 }
}
