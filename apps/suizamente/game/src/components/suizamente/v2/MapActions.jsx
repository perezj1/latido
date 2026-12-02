import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {Icono} from './Icono'

export function MapActions({canton,canDecorate,businesses,decoration,newCount=0}){
 const [open,setOpen]=useState(false),root=useRef(null),trigger=useRef(null)
 useEffect(()=>{setOpen(false)},[canton])
 useEffect(()=>{
  if(!open)return
  const outside=e=>{if(!root.current?.contains(e.target))setOpen(false)}
  const escape=e=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 if(!canDecorate&&!businesses)return null
 return <div className="sv-map-actions" ref={root}>
  {open&&<nav id="sv-map-actions-list" aria-label="Acciones del mapa">
   {canDecorate&&<Link to={'/suizamente/mapa/decorar?canton='+encodeURIComponent(canton)+(decoration?'&decoracion='+encodeURIComponent(decoration):'')} onClick={()=>setOpen(false)} aria-label={'Decorar tu Suiza'+(newCount?': '+newCount+' decoraciones sin poner':'')}><Icono nombre="pincel"/>Decorar{newCount>0&&<b>{newCount}</b>}</Link>}
   {businesses&&<Link to={'/suizamente/negocios/info'+(canton?'?canton='+encodeURIComponent(canton):'')} onClick={()=>setOpen(false)}><Icono nombre="tuNegocio"/>Añadir mi negocio</Link>}
  </nav>}
  <button type="button" ref={trigger} aria-label="Opciones del mapa" aria-expanded={open} aria-controls="sv-map-actions-list" onClick={()=>setOpen(v=>!v)}><span aria-hidden="true">{open?'×':'＋'}</span></button>
 </div>
}
