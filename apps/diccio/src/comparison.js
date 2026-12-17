import { modes } from './game-rules.js';

export function recordCorrect(word,question) {
  if (modes.includes(question.modo)) (word.am ??= {})[question.modo]=1;
}

export function correctCount(words,game='todos') {
  return Object.values(words).filter(w=>game==='todos'
    ? w.ok>0 || modes.some(mode=>w.am?.[mode]===1)
    : w.am?.[game]===1).length;
}

// Punto único para el futuro reparto agregado. Sin servidor no se estima la población.
export function obtenerReparto(juego) {
  void juego;
  return null;
}

export function comparison(count,distribution) {
  const {personas,maximo,barras,media}=distribution||{};
  if (!Number.isSafeInteger(personas)||personas<50||!Number.isSafeInteger(maximo)||maximo<1||
      !Array.isArray(barras)||barras.length!==20||barras.some(x=>!Number.isFinite(x)||x<0)) return null;
  const total=barras.reduce((sum,x)=>sum+x,0);
  if (!total) return null;
  const position=Math.min(20,Math.max(0,count)*20/maximo);
  const bin=Math.min(19,Math.floor(position));
  const below=barras.slice(0,bin).reduce((sum,x)=>sum+x,0)+barras[bin]*(position-bin);
  const mean=Number.isFinite(media)&&media>=0&&media<=maximo ? media :
    barras.reduce((sum,x,i)=>sum+x*(i+.5)*maximo/20,0)/total;
  const peak=Math.max(...barras);
  return {personas,maximo,bin,percent:Math.round(100*below/total),mean:Math.round(mean),
    heights:barras.map(x=>Math.max(4,Math.round(100*x/peak)))};
}
