export const LEVELS=['A1','A2','B1','B2','C1','C2'];
export const LEVEL_NAMES={A0:'Empiezo de cero',A1:'Principiante',A2:'Básico',B1:'Intermedio',B2:'Intermedio alto',C1:'Avanzado',C2:'Dominio'};
export const LEVEL_DESCRIPTIONS={A0:'Empiezas de cero. Empieza con las palabras de A1.',A1:'Palabras frecuentes para presentarte y resolver necesidades sencillas.',A2:'Vocabulario para compras, vivienda, trámites y conversaciones habituales.',B1:'Recursos para desenvolverte y explicar experiencias y opiniones.',B2:'Vocabulario más preciso para el trabajo, la actualidad y la argumentación.',C1:'Matices, registros formales y vocabulario abstracto y profesional.',C2:'Precisión léxica, diferencias sutiles de significado.'};
export const learningLevel=level=>LEVELS.includes(level)?level:'A1';
export const atLevel=(word,level)=>!word.niv||word.niv===learningLevel(level);
export function levelPool(words,level){return words.filter(word=>atLevel(word,level))}
export function assessVocabulary(answers,perLevel=4){
 let result='A0';
 for(const [i,level] of LEVELS.entries()){
  const block=answers.slice(i*perLevel,(i+1)*perLevel);
  if(block.length!==perLevel||block.filter(Boolean).length<Math.ceil(perLevel*0.75))break;
  result=level;
 }
 return result;
}

// Keep eligible easier words. Only borrow harder ones to fill a short deck.
export function practicePool(words,level,minimum=12){
 const target=learningLevel(level);
 const sorted=words.slice().sort((a,b)=>(a.niv||target).localeCompare(b.niv||target));
 return sorted.slice(0,Math.max(minimum,sorted.filter(p=>!p.niv||p.niv<=target).length));
}
export function struggling(words,progress,level){
 if(level<'A2')return false;
 let ok=0,ko=0;
 for(const p of words)if(p.niv===level){ok+=progress[p.id]?.ok||0;ko+=progress[p.id]?.ko||0}
 return ok+ko>=20&&ko>ok;
}

// The swipe deck is independent of the fixed exercises and phrase sheets.
export function discoverySituation(words,level,progress={}){
 const target=learningLevel(level);
 const eligible=practicePool(words,target,0);
 const current=eligible.filter(p=>p.niv===target);
 const review=eligible.filter(p=>p.niv<target).sort((a,b)=>
  b.niv.localeCompare(a.niv)||(progress[a.id]?.v||0)-(progress[b.id]?.v||0));
 return current.concat(review.slice(0,Math.max(0,8-current.length)));
}

export const previousLevel=level=>LEVELS[LEVELS.indexOf(level)-1];
export function studyPool(words,level){
 const target=learningLevel(level),review=previousLevel(target);
 const selected=words.filter(p=>!p.niv||p.niv===target||p.niv===review);
 if(selected.length)return selected;
 const fallback=LEVELS.filter(n=>n<target&&words.some(p=>p.niv===n)).at(-1);
 return words.filter(p=>p.niv===fallback);
}
