import {stamps} from './route.js';
import {practicePool,LEVELS} from './levels.js';
export function wordState(w){
 if(w?.c>=3)return new Set(w.d).size>=3?'dominada':'sabes';
 return w?.ok?'aprendiendo':w?.v?'vista':'nueva';
}
export const correctDays=(a=[],b=[])=>[...new Set([...a,...b])].sort().slice(-5);
export const examGoal=n=>Math.ceil(n*4/5);
export function examWords(words,w){
 const known=words.filter(p=>w[p.id]?.c>=3);
 if(known.length>=10)return known;
 const seen=words.filter(p=>w[p.id]?.v);
 return seen.length>=10?seen:words;
}
// Profile and bands are evidence of mastery. The practice level is derived, never saved.
export function masteredLevel(profile,g){
 const levels=new Set([profile,...g?.niv??[],...g?.exams??[]]);
 return LEVELS.findLast(n=>levels.has(n))||'A0';
}
export function adaptLevel(profile,g,available=LEVELS){
 const mastered=masteredLevel(profile,g);
 const next=LEVELS[LEVELS.indexOf(mastered)+1];
 return next&&available.includes(next)?next:mastered==='A0'?'A1':mastered;
}
export function migrateLevel(state){
 const g=state.g??={};
 state.perfil??={};
 g.exams??=[...g.niv??[]];
 const level=masteredLevel(state.perfil.nivel,g);
 g.niv=LEVELS.slice(0,LEVELS.indexOf(level)+1);
 state.perfil.nivel=level;
}
export function applyAssessment(state,level){
 migrateLevel(state);
 const count=state.g.niv.length;
 state.test=1;
 if(LEVELS.indexOf(level)>=count)state.perfil.nivel=level;
 migrateLevel(state);
 return state.g.niv.slice(count);
}
export function passExam(state,level){
 migrateLevel(state);
 if(!LEVELS.includes(level)||state.g.exams.includes(level))return;
 state.g.exams.push(level);
 migrateLevel(state);
}

export function mergeRewards(a={},b={},latest={}){
 const g={...latest,niv:[...new Set([...a.niv||[],...b.niv||[]])].sort(),
  manana:[...new Set([...a.manana||[],...b.manana||[]])].sort(),med:{...a.med},rs:{...a.rs},mis:{...a.mis}};
 for(const [id,date] of Object.entries(b.med||{}))if(!g.med[id]||g.med[id]>date)g.med[id]=date;
 for(const [id,n] of Object.entries(b.rs||{}))g.rs[id]=Math.max(n,g.rs[id]||0);
 for(const [id,n] of Object.entries(b.mis||{}))g.mis[id]=Math.max(n,g.mis[id]||0);
 for(const k of ['hito','partidas','alea','gipfel','cero','finPost'])g[k]=Math.max(a[k]||0,b[k]||0);
 if(a.exams||b.exams)g.exams=[...new Set([...(a.exams??a.niv??[]),...(b.exams??b.niv??[])])].sort();
 g.temaNo=[a.temaNo,b.temaNo].filter(Boolean).sort().pop()||'';
 return g;
}

export function unlocked(id,route,earned,selected){
 if(['suave','oscuro','foto',selected].includes(id))return true;
 if(id===route.postalFinal.fondo)return route.lugares.every((_,i)=>earned(i));
 return route.lugares.some((l,i)=>l.fondo===id&&earned(i));
}

export function earnMedals(g,stats,today){
 const rules={
  erste:g.partidas>=1,grueezi:stats.swiss>=5,puenktlich:new Set(g.manana).size>=7,
  gipfel:!!g.gipfel,zug:g.alea>=10,papeles:stats.documents>0&&stats.documents===stats.knownDocuments,
  ausdauer:stats.streak>=7,hundert:stats.known>=100,blitz:stats.record>=15,fehlerlos:!!g.cero,
  wanderer:stats.cards>=4,mision:Object.values(g.mis).includes(3),sammler:stats.cards>=8,chuchi:stamps(g)===6
 };
 const earned=Object.keys(rules).filter(id=>rules[id]&&!g.med[id]);
 for(const id of earned)g.med[id]=today;
 return earned;
}

export function isoWeek(date=new Date()){
 const t=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));
 t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));
 const year=t.getUTCFullYear();
 const number=Math.ceil(((t-Date.UTC(year,0,1))/86400000+1)/7);
 return year+'-'+String(number).padStart(2,'0');
}
export function weeklyTopic(items,level,g,key){
 if(g.week?.key===key)return g.week.id;
 const eligible=items.filter(x=>x.nivel<=level);
 const pending=eligible.filter(x=>!(g.mis[x.id]>=3));
 const options=pending.length?pending:eligible;
 return options[Number(key.slice(-2))%options.length]?.id||'';
}
export function situationWords(words,level){
 return practicePool(words,level,8);
}
export const optionCount=level=>level==='A1'?2:3;
