import {createContext,useCallback,useContext,useLayoutEffect,useRef,useState} from 'react'
import {useLocation,useNavigate,useNavigationType} from 'react-router-dom'
import {previousScreenIndex,readScreenHistory,transientGameRoute} from './navigationHistory.js'
import {useAuth} from './src/hooks/useAuth'
import {useEntry} from './entry'

const HOME='/suizamente',NavigationContext=createContext(null)
const plainHome=path=>['/','/suizamente','/suizamente/'].includes(path)
const historyIndex=()=>Number.isInteger(window.history.state?.idx)?window.history.state.idx:0

// Run before BrowserRouter reads the URL. A direct link has Home underneath it;
// an existing history (including a reload) is left exactly where it was.
export function initializeGameHistory(){
 const state=window.history.state||{},path=location.pathname+location.search+location.hash
 if((!Number.isInteger(state.idx)||state.idx===0)&&!plainHome(path)){
  window.history.replaceState({idx:0,key:'suizamente-home',usr:null},'',HOME)
  window.history.pushState({...state,idx:1},'',path)
 }
}

export function GameNavigationProvider({children}){
 const {authUser}=useAuth(),{account}=useEntry(),navigate=useNavigate(),location=useLocation(),pending=useRef(null),arriving=useRef(null),[resetting,setResetting]=useState(false)
 const type=useNavigationType(),entries=useRef(null),previous=useRef({index:historyIndex(),path:location.pathname+location.search+location.hash}),skipping=useRef(false)
 if(!entries.current)entries.current=readScreenHistory(sessionStorage)
 const currentPath=location.pathname+location.search+location.hash,index=historyIndex(),backtracking=index>0&&type==='POP'&&index<previous.current.index&&(transientGameRoute(currentPath)||entries.current[index]?.transient||currentPath===previous.current.path)
 const back=useCallback((fallback=HOME)=>{const current=historyIndex();if(current>0)navigate(previousScreenIndex(entries.current,current,window.location.pathname+window.location.search+window.location.hash)-current);else navigate(fallback,{replace:true})},[navigate])
 const reset=useCallback((destination=HOME)=>{
  const url=new URL(/^\/suizamente(?:\/|\?|$)/.test(destination)?destination:HOME,window.location.origin),safe=url.pathname+url.search+url.hash
  pending.current=safe
  setResetting(true)
  const index=historyIndex()
  if(index>0)navigate(-index)
  else if(!plainHome(window.location.pathname+window.location.search+window.location.hash))navigate(HOME,{replace:true})
  else{pending.current=null;if(!plainHome(safe)){arriving.current=safe;navigate(safe)}else setResetting(false)}
 },[navigate])
 useLayoutEffect(()=>{
  // Router transitions may follow a synchronous account update. Never rewind
  // a newer browser URL while React still renders the previous location.
  if(window.location.pathname+window.location.search+window.location.hash!==location.pathname+location.search+location.hash)return
  const current=historyIndex(),path=location.pathname+location.search+location.hash,from=previous.current;previous.current={index:current,path}
  if(!pending.current&&!arriving.current&&backtracking){skipping.current=location.key;setResetting(true);navigate(previousScreenIndex(entries.current,current,from.path)-current);return}
  if(skipping.current){if(skipping.current===location.key)return;skipping.current=false;setResetting(false)}
  if(type==='PUSH')for(const key of Object.keys(entries.current))if(Number(key)>=current)delete entries.current[key]
  entries.current[current]={path,transient:transientGameRoute(path)||!!document.querySelector('.sv-root form')}
  try{sessionStorage.setItem('suizamente:historial-pantallas',JSON.stringify(entries.current))}catch{/* Back still works in memory. */}
  if(arriving.current){
   if(location.pathname+location.search+location.hash===arriving.current){arriving.current=null;setResetting(false)}
   return
  }
  if(pending.current){
   if(historyIndex()>0)return
   if(!plainHome(location.pathname+location.search+location.hash)){navigate(HOME,{replace:true});return}
   const destination=pending.current;pending.current=null
   if(!plainHome(destination)){arriving.current=destination;navigate(destination)}else setResetting(false)
   return
  }
  // Returning to Inicio must not leave old tabs, login or profile forms behind it.
  // At index zero, native Back leaves the app; no popstate trap or window.close.
  if(account&&account===authUser?.id&&plainHome(location.pathname+location.search+location.hash)&&historyIndex()>0)reset()
 },[location.key,location.pathname,location.search,location.hash,account,authUser?.id,navigate,reset,type,backtracking])
 return <NavigationContext.Provider value={{enter:reset,back,resetting:resetting||backtracking}}>{children}</NavigationContext.Provider>
}
export const useGameNavigation=()=>useContext(NavigationContext)
