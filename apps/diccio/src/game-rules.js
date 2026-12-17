import {alternateTopics,category,repeatedTopic} from './rotation.js';
import { noun, lema, esc } from './lema.js';
export { noun };
import {assessVocabulary,LEVELS,learningLevel} from './levels.js';
export const modes=['significa','dice','articulo','hueco','escucha','plural'];
export const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const form=p=>/\*([^*]+)\*/.exec(p.ej||'')?.[1]||p.w;
export function shuffle(array,random=Math.random){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function eligible(mode,p,voice=true){if(mode==='articulo')return noun(p);if(mode==='plural')return noun(p)&&!!p.ex&&!['=','—'].includes(p.ex);if(mode==='hueco')return /\*[^*]+\*/.test(p.ej||'');if(mode==='escucha')return voice&&p.cat!=='suizo';return true}
export function buildQuestion(mode,p,bank,random=Math.random){
 bank=bank.filter(x=>!p.niv||!x.niv||x.niv===p.niv);
 const q={modo:mode,w:p,ops:[],ok:''},same=x=>x.id!==p.id&&(noun(p)?noun(x):x.tipo===p.tipo);
 const options=(answer,fn,filter=same)=>{
  if(fn===lema)q.lemmas=new Map([[answer,p]]);
  const seen=new Set([normalize(answer)]),out=[answer];for(const x of shuffle(bank,random)){const value=fn(x);if(!filter(x)||!value||seen.has(normalize(value)))continue;seen.add(normalize(value));out.push(value);q.lemmas?.set(value,x);if(out.length===3)break}return out.length===3?shuffle(out,random):null;
 };
 if(mode==='articulo'){q.main=p.w;q.sub=p.es;q.de=1;q.art=1;q.ok=p.tipo;q.ops=['der','die','das'];}
 if(mode==='significa'){q.main=lema(p);q.de=1;q.ok=p.es;q.ops=options(q.ok,x=>x.es);}
 if(mode==='dice'){q.main=p.es;q.ok=lema(p);q.opsDe=1;q.ops=options(q.ok,lema,x=>same(x)&&normalize(x.es)!==normalize(p.es));}
 if(mode==='hueco'){q.frase=esc(p.ej).replace(/\*[^*]+\*/,'<span class="hueco"></span>');q.sub=p.ejEs;q.ok=form(p);q.opsDe=1;q.ops=options(q.ok,form,x=>same(x)&&normalize(x.es)!==normalize(p.es));}
 if(mode==='escucha'){
  const heard=new Set([normalize(p.w)]);
  q.ok=lema(p);q.opsDe=1;
  q.ops=options(q.ok,lema,x=>{
   const text=normalize(x.w);
   if(!same(x)||heard.has(text))return false;
   heard.add(text);return true;
  });
 }
 if(mode==='plural'){
  q.main=lema(p);q.de=1;q.sub='¿Cómo es en plural?';q.ok='die '+p.ex;q.opsDe=1;
  const bad=[...new Set([p.w,p.w+'e',p.w+'en',p.w+'n',p.w+'er',p.w+'s'].map(x=>'die '+x))].filter(x=>normalize(x)!==normalize(q.ok));
  q.ops=shuffle([q.ok,...shuffle(bad,random).slice(0,2)],random);
 }
 return q.ops?.length===3&&new Set(q.ops.map(normalize)).size===3?q:null;
}
export function nextQuestion(game,bank,voice=true,random=Math.random){
 const combined=[...game.pool,...bank];
 const pool=game.orden?[game.orden[game.i]]:shuffle(game.pool,random);
 const choices=game.modo==='mezcla'?shuffle(modes,random):[game.modo==='escucha'&&!voice?'significa':game.modo];
 const used=new Set(game.usadas);
 const byId=new Map(game.pool.map(p=>[p.id,p]));
 const previous=game.usadas.slice(-24).map(id=>byId.get(id)).filter(Boolean);
 const blocked=game.orden?null:repeatedTopic(previous);
 const other=blocked===null?pool:pool.filter(p=>category(p)!==blocked);
 // In mixed games try every eligible mode and even a previously used word
 // from another topic before falling back to the only playable topic.
 const groups=blocked===null?[pool]:[other,pool.filter(p=>category(p)===blocked)];
 for(const group of groups){
  for(const repeat of [false,true]){
   for(const mode of choices){
    const candidates=group.filter(p=>p&&used.has(p.id)===repeat&&eligible(mode,p,voice));
    for(const p of alternateTopics(candidates,previous,random)){
     const q=buildQuestion(mode,p,combined,random);
     if(q){game.usadas.push(p.id);return q}
    }
   }
  }
 }
 return null;
}
export function gameFinished(game){if(game.test)return game.i>=game.n;if(game.reto==='reloj')return game.seg<=0;if(game.reto==='racha')return !!game.fallo;return game.vidas<=0||game.i>=game.n}
export const levelFromAnswers=assessVocabulary;
export function buildLevelTest(bank,random=Math.random){
 return LEVELS.flatMap(level=>{
  const words=shuffle(bank.filter(p=>p.niv===level&&p.cat!=='suizo'),random);
  const selected=[];
  for(const p of alternateTopics(words,[],random)){
   if(buildQuestion('significa',p,words,random))selected.push(p);
   if(selected.length===4)break;
  }
  return selected;
 });
}
export function wordAnswer(word,correct){return {...word,ok:(word.ok||0)+(correct?1:0),ko:(word.ko||0)+(correct?0:1),c:correct?Math.min(5,(word.c||0)+1):0}}

// Keep a stable practice deck across the six nodes, including sparse topics.
export function chapterWords(words,topic,level,index=0){
 const bank=words.filter(p=>p.niv===learningLevel(level)&&(topic==='suizo')===(p.cat==='suizo'));
 const deck=bank.filter(p=>p.cat===topic);
 const rest=bank.filter(p=>p.cat!==topic),offset=index*23%Math.max(1,rest.length);
 let plurals=deck.filter(p=>eligible('plural',p)).length;
 for(const word of [...rest.slice(offset),...rest.slice(0,offset)]){
  const plural=eligible('plural',word);
  if(deck.length>=12&&(!plural||plurals>=8))continue;
  deck.push(word);
  if(plural)plurals++;
 }
 return deck;
}
