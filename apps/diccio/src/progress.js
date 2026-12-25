import {correctDays,mergeRewards,migrateLevel} from './rewards.js';
import { migrateBackgrounds } from './backgrounds.js';
import { migrateNotifications } from './notifications.js';
export const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function migrate(value){
 const state=migrateNotifications(migrateBackgrounds(value));
 if(!state)return state;
 if(state.g||state.perfil?.nivel)migrateLevel(state);
 const sets=state._sync?.sets||{};
 const ids=new Set(state.favs||[]);
 for(const [key,event] of Object.entries(sets)){
  if(!key.startsWith('fav:'))continue;
  const id=key.slice(4),target='list:repaso:'+id;
  if(event.on){
   ids.add(id);
   if(!sets[target]||sets[target].at<event.at)sets[target]=event;
  }else ids.delete(id);
  delete sets[key];
 }
 if(ids.size){
  const lists=state.listas||[];
  const saved=lists.find(l=>l.id==='repaso')||{id:'repaso',n:'Para repasar',ids:[]};
  saved.ids=union(saved.ids,[...ids]);
  state.listas=[saved,...lists.filter(l=>l!==saved)];
 }
 state.favs=[];
 return state;
}
const clone = value => migrate(JSON.parse(JSON.stringify(value)));
const union = (a=[],b=[]) => [...new Set([...a,...b])];
const maxMap = (a={},b={}) => Object.fromEntries(union(Object.keys(a),Object.keys(b)).map(k=>[k,Math.max(a[k]||0,b[k]||0)]));

export function mergeProgress(left={},right={}) {
  const leftReset=left._sync?.resetAt||0,rightReset=right._sync?.resetAt||0;
  if(leftReset!==rightReset)return clone(leftReset>rightReset?left:right);
  const a=clone(left),b=clone(right),am=a._sync||{},bm=b._sync||{};
  const deleted={ lists:maxMap(am.deleted?.lists,bm.deleted?.lists), words:maxMap(am.deleted?.words,bm.deleted?.words) };
  const clocks=maxMap(am.clocks,bm.clocks),events={...am.events,...bm.events};
  const choose=k=>(bm.clocks?.[k]||0)>(am.clocks?.[k]||0)?b[k]:a[k]??b[k];
  const result={...b,...a,plus:a.plus===true||b.plus===true,perfil:choose('perfil'),aj:choose('aj'),seguir:choose('seguir'),favs:[],onb:Math.max(a.onb||0,b.onb||0),test:Math.max(a.test||0,b.test||0)};
  const draftClock=meta=>meta.clocks?._onboarding??meta.clocks?.perfil??0;
  const draft=draftClock(bm)>draftClock(am)?b._onboarding:a._onboarding;
  if(draft)result._onboarding=draft;
  else if(clocks._onboarding||result.onb)delete result._onboarding;
  const lists=new Map();
  for(const item of [...(a.listas||[]),...(b.listas||[])]){
    if(deleted.lists[item.id])continue;
    const old=lists.get(item.id);lists.set(item.id,old?{...old,ids:union(old.ids,item.ids)}:item);
  }
  if(!lists.has('repaso'))lists.set('repaso',{id:'repaso',n:'Para repasar',ids:[]});
  // The fixed saved list always stays first, as expected by the word actions.
  result.listas=[lists.get('repaso'),...[...lists.values()].filter(l=>l.id!=='repaso')];
  const owned=new Map();for(const item of [...(b.propias||[]),...(a.propias||[])])if(!deleted.words[item.id])owned.set(item.id,item);
  result.propias=[...owned.values()];
  for(const list of result.listas)list.ids=list.ids.filter(id=>!deleted.words[id]);
  const history=new Map();for(const h of [...(a.hist||[]),...(b.hist||[])]){const key=Array.isArray(h)?h[0]:typeof h==='string'?h:h.id;if(!deleted.words[key]){const old=history.get(key);history.set(key,!old||(h[1]||0)>(old[1]||0)?h:old)}}
  result.hist=[...history.values()].sort((x,y)=>(y[1]||0)-(x[1]||0)).slice(0,300);
  if(a.g||b.g){result.g=mergeRewards(a.g,b.g,choose('g'));migrateLevel(result)}
  result.w={};
  for(const id of union(Object.keys(a.w||{}),Object.keys(b.w||{}))){
    if(deleted.words[id])continue;
    const aw=a.w?.[id]||{},bw=b.w?.[id]||{},answers=Object.values(events).filter(e=>e.word===id).sort((x,y)=>x.at-y.at||x.id.localeCompare(y.id));
    const ok=answers.filter(e=>e.ok).length,ko=answers.length-ok;
    let streak=Math.max(aw.c||0,bw.c||0);if(answers.length){streak=0;for(let i=answers.length-1;i>=0&&answers[i].ok;i--)streak++}
    result.w[id]={v:Math.max(aw.v||0,bw.v||0),ok:Math.max(aw.ok||0,bw.ok||0,ok),ko:Math.max(aw.ko||0,bw.ko||0,ko),c:Math.min(5,streak)};
    if(aw.d||bw.d)result.w[id].d=correctDays(aw.d,bw.d);
    if(aw.am||bw.am)result.w[id].am={...aw.am,...bw.am};
  }
  const day=[a.dia?.f,b.dia?.f].filter(Boolean).sort().at(-1)||'';
  result.dia={f:day,vistas:union(a.dia?.f===day?a.dia.vistas:[],b.dia?.f===day?b.dia.vistas:[])};
  result.dias=union(a.dias,b.dias).sort();
  result.racha=(a.racha?.f||'')>(b.racha?.f||'')?a.racha:b.racha||a.racha;
  if(day&&result.dia.vistas.length>=(result.perfil?.dia||5))result.dias=union(result.dias,[day]).sort();
  if(result.dias.length){let streak=1;for(let i=result.dias.length-1;i>0;i--){if(Date.parse(result.dias[i])-Date.parse(result.dias[i-1])!==86400000)break;streak++;}result.racha={n:streak,f:result.dias.at(-1)}}
  result.camino=maxMap(a.camino,b.camino);result.records=maxMap(a.records,b.records);
  result.stats={r:Math.max(a.stats?.r||0,b.stats?.r||0,Object.values(result.w).reduce((n,w)=>n+w.ok+w.ko,0)),ok:Math.max(a.stats?.ok||0,b.stats?.ok||0,Object.values(result.w).reduce((n,w)=>n+w.ok,0))};
  const sets={...am.sets};for(const [k,v]of Object.entries(bm.sets||{}))if(!sets[k]||v.at>sets[k].at||(v.at===sets[k].at&&!v.on))sets[k]=v;
  for(const [k,v]of Object.entries(sets)){
    const [kind,...parts]=k.split(':');
    if(kind==='list'){const list=result.listas.find(l=>l.id===parts[0]),id=parts.slice(1).join(':');if(list)list.ids=v.on?union(list.ids,[id]):list.ids.filter(x=>x!==id)}
  }
  result._sync={clocks,deleted,events,sets,resetAt:leftReset};delete result.cuenta;
  return result;
}

export function createPersistence(storage=globalThis.localStorage) {
  let scope='guest',state=null,snapshot=null,client=null,user=null,timer=null,saving=false,pending=false,generation=0;
  const key=()=>`diccio:progress:${scope}`;
  const read=k=>{try{return JSON.parse(storage.getItem(k)||'null')}catch{return null}};
  const write=(k,v)=>{try{storage.setItem(k,JSON.stringify(v))}catch{globalThis.dispatchEvent?.(new CustomEvent('diccio:storage-error'))}};
  let getState=()=>state,onChange=()=>{},onStatus=()=>{};
  function save(value){
    state=value;const clean=clone(value);delete clean.cuenta;
    clean._sync=clean._sync||{clocks:{},deleted:{lists:{},words:{}},events:{}};
    const meta=clean._sync;meta.clocks||={};meta.deleted||={lists:{},words:{}};meta.events||={};
    for(const name of ['perfil','aj','seguir','g','_onboarding'])if(JSON.stringify(clean[name])!==JSON.stringify(snapshot?.[name]))meta.clocks[name]=Date.now();
    meta.sets||={};
    const membership=(prefix,before=[],after=[])=>{for(const id of union(before,after))if(before.includes(id)!==after.includes(id))meta.sets[prefix+id]={on:after.includes(id),at:Date.now()}};
    for(const list of clean.listas||[])membership('list:'+list.id+':',snapshot?.listas?.find(l=>l.id===list.id)?.ids,list.ids);
    for(const [name,field] of [['lists','listas'],['words','propias']])for(const old of snapshot?.[field]||[])if(!(clean[field]||[]).some(x=>x.id===old.id)&&old.id!=='repaso')(meta.deleted[name]||={})[old.id]=Date.now();
    value._sync=meta;write(key(),clean);snapshot=clean;pending=true;schedule();
  }
  function schedule(){clearTimeout(timer);if(user&&globalThis.navigator?.onLine!==false)timer=setTimeout(flush,4000)}
  async function flush(){
    if(saving||!user||!client||!pending||globalThis.navigator?.onLine===false)return;
    saving=true;const id=user.id,epoch=generation;pending=false;onStatus('Guardando…');
    try{
      for(let attempt=0;attempt<4;attempt++){
        const remote=await client.from('diccio_progreso').select('datos,revision').eq('user_id',id).maybeSingle();if(remote.error)throw remote.error;
        if(epoch!==generation)return;
        const merged=mergeProgress(getState(),remote.data?.datos||{});
        const revision=remote.data?.revision;
        const query=remote.data?client.from('diccio_progreso').update({datos:merged,revision:revision+1}).eq('user_id',id).eq('revision',revision):client.from('diccio_progreso').insert({user_id:id,datos:merged,revision:1});
        const saved=await query.select('revision');
        if(epoch!==generation)return;
        if(saved.error?.code==='23505')continue;if(saved.error)throw saved.error;if(!saved.data?.length)continue;
        const latest=mergeProgress(getState(),merged);onChange(latest);write(key(),latest);snapshot=clone(latest);onStatus('Progreso guardado');return;
      }
      throw new Error('conflict');
    }catch{pending=true;onStatus('Guardado en este dispositivo. Reintentaremos la sincronización.');clearTimeout(timer);timer=setTimeout(flush,20000)}finally{saving=false;if(pending)schedule()}
  }
  return {
    load(fallback){const value=migrate(read(key())||read('diccio-latido-v1')||fallback);if(value){delete value.cuenta;if(value.perfil)snapshot=clone(value)}return value},save,flush,
    configure(options){getState=options.getState;onChange=options.onChange;onStatus=options.onStatus||onStatus;snapshot=clone(getState())},
    answer(word,ok,mode){const s=getState();s._sync||={clocks:{},deleted:{lists:{},words:{}},events:{}};const id=crypto.randomUUID();s._sync.events[id]={id,word,ok,mode,at:Date.now()};},
    async pull(){
      if(saving||!user||!client||globalThis.navigator?.onLine===false)return;
      const epoch=generation,id=user.id;
      try{const remote=await client.from('diccio_progreso').select('datos').eq('user_id',id).maybeSingle();if(remote.error||!remote.data||epoch!==generation)return;const latest=mergeProgress(getState(),remote.data.datos);onChange(latest);write(key(),latest);snapshot=clone(latest)}catch{/* Keep the local state during a connection failure. */}
    },
    async connect(supabase,session){
      generation++;client=supabase;user=session?.user||null;clearTimeout(timer);
      if(!user){scope='guest';snapshot=null;return null}
      const guest=scope==='guest'?getState():{};scope=user.id;
      const local=read(key())||{};const combined=mergeProgress(guest,local);snapshot=clone(combined);onChange(combined);write(key(),combined);pending=true;await flush();return getState();
    },
    async logout(){await flush();generation++;user=null;scope='guest';pending=false;clearTimeout(timer);snapshot=null;return read(key())},
    reset(){generation++;clearTimeout(timer);pending=false;storage.removeItem(key());snapshot=null},
  };
}
