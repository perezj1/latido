// Presentation only: question ids, option indexes and saved answers stay canonical.
export const cantonNames={
 ZH:'Zürich',BE:'Bern',LU:'Luzern',UR:'Uri',SZ:'Schwyz',OW:'Obwalden',NW:'Nidwalden',GL:'Glarus',ZG:'Zug',FR:'Freiburg',SO:'Solothurn',BS:'Basel-Stadt',BL:'Basel-Landschaft',SH:'Schaffhausen',AR:'Appenzell Ausserrhoden',AI:'Appenzell Innerrhoden',SG:'St. Gallen',GR:'Graubünden',AG:'Aargau',TG:'Thurgau',TI:'Tessin',VD:'Waadt',VS:'Wallis',NE:'Neuenburg',GE:'Genf',JU:'Jura',
}
const names={
 'Appenzell Rodas Exteriores':'Appenzell Ausserrhoden','Appenzell Rodas Interiores':'Appenzell Innerrhoden',
 'Appenzell R. Ext.':'Appenzell Ausserrhoden','Appenzell R. Int.':'Appenzell Innerrhoden',
 'Basilea-Ciudad':'Basel-Stadt','Basilea-Campiña':'Basel-Landschaft',
 Zúrich:'Zürich',Berna:'Bern',Lucerna:'Luzern',Glaris:'Glarus',Friburgo:'Freiburg',Fribourg:'Freiburg',Soleura:'Solothurn',Basilea:'Basel',
 'San Galo':'St. Gallen',Grisones:'Graubünden',Argovia:'Aargau',Turgovia:'Thurgau',Tesino:'Tessin',Ticino:'Tessin',Vaud:'Waadt',Valais:'Wallis',Neuchâtel:'Neuenburg',Ginebra:'Genf',Genève:'Genf',
 Lausana:'Lausanne',Coira:'Chur',Sion:'Sitten',Delémont:'Delsberg',Cervino:'Matterhorn',
}
const regions={'Suiza central':'Zentralschweiz','Zúrich':'Zürich',Noroeste:'Nordwestschweiz','Espacio Mittelland':'Espace Mittelland','Región del Lemán':'Genferseeregion',Tesino:'Tessin','Suiza oriental':'Ostschweiz'}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const lookup=new Map(Object.entries(names).map(([name,german])=>[name.toLocaleLowerCase('de'),german]))
const pattern=new RegExp('https?://[^\\s]+|(?<![\\p{L}\\p{N}_])(?:'+Object.keys(names).sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?![\\p{L}\\p{N}_])','giu')
export const placeText=text=>text.replace(pattern,name=>lookup.get(name.toLocaleLowerCase('de'))||name)
const textFields=new Set(['pregunta','frase','dato','cosa','detalle','texto','titulo','t','pistas','solucion'])
export function withGermanPlaces(value,key=''){
 if(typeof value==='string')return textFields.has(key)?placeText(value):value
 if(Array.isArray(value))return value.map(item=>withGermanPlaces(item,key))
 if(!value||typeof value!=='object')return value
 const result=Object.fromEntries(Object.entries(value).map(([field,item])=>[field,withGermanPlaces(item,field)]))
 if(key==='cantones'&&cantonNames[value.id])result.nombre=cantonNames[value.id]
 if(key==='regiones'&&regions[value.nombre])result.nombre=regions[value.nombre]
 return result
}
