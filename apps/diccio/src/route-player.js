export function playerInitial(name,email){
 const text=String(name||'').normalize('NFC').trim()||String(email||'').normalize('NFC').trim();
 return [...text][0]?.toLocaleUpperCase('es')||'d';
}
export function playerSide(offsets,index){
 const adjacent=index>0?offsets[index-1]:offsets[index+1]??0;
 return adjacent<offsets[index]?'der':'izq';
}
