export const noun=p=>['der','die','das'].includes(p.tipo);
export const lema=p=>noun(p)?p.w+', '+p.tipo:p.w;
export const spoken=p=>p.w;
export const titleSize=p=>Math.max(24,Math.min(50,Math.floor(560/Math.max(p.w.length,6))));

export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const wordLine=text=>`<span class="word-line">${esc(text)}</span>`;
export const singleWord=text=>/\s/.test(text)?esc(text):wordLine(text);

export function renderTitle(p,color=true){
 const pill=noun(p)?`<span class="art${color?' '+p.tipo:''}">${p.tipo}</span> `:'';
 return pill+wordLine(p.w);
}

export function renderLema(p,color=true){
 const article=noun(p);
 return `<span class="lema"><b>${esc(p.w)}${article?',':''}</b>${article?` <span class="art${color?' '+p.tipo:''}">${p.tipo}</span>`:''}</span>`;
}

export function toggleExample(button){
 const example=button.ownerDocument.getElementById(button.getAttribute('aria-controls'));
 if(!example)return;
 const open=example.hidden;
 example.hidden=!open;
 button.setAttribute('aria-expanded',String(open));
 button.title=open?'Ocultar la frase':'Ver en una frase';
 button.setAttribute('aria-label',button.title);
}

export const esCH=p=>p.cat==='suizo'||p.cat==='helvetismos'||!!p.alt||!!p.swiss||!!p.enAlemania;
export const altTxt=p=>p.alt.startsWith('DE:')?'En alemán se dice «'+p.alt.slice(3)+'»':p.alt.startsWith('STD:')?'En alemán estándar: «'+p.alt.slice(4)+'»':'';

export const sheetTitleSize=word=>Math.max(24,Math.min(38,Math.floor(440/Math.max(word.length,6))));
export const sheetSpeech=p=>noun(p)?p.tipo+' '+p.w:p.w;
