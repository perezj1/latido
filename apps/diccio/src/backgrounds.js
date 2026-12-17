export const backgrounds=[
 ['foto','Tu foto'],['suave','Claro',true],['oscuro','Oscuro'],
 ['alpino','El Cervino',true,'#4A44AC'],['valle','Noche en el valle',false,'#1E1756'],
 ['montana','Lago de montaña',true,'#EFE2BA'],['teleferico','Teleférico',true,'#7DB9EA'],
 ['viaducto','Tren de montaña',false,'#1C2858'],
 ['parapente','Parapentes',true,'#86B2EA',true],['prado','Prado con tren',true,'#9CC7F0',true],
 ['nevada','Nevando',true,'#97A3D6',true],['vapor','Barco al atardecer',false,'#24275A',true]
].map(([id,t,claro=false,sky,anim=false])=>({id,t,claro,sky,anim,libre:1}));
const previous=new Map(Object.entries({alpes:'valle',bosque:'valle',lago:'montana',ciudad:'viaducto'}));
export function normalizeBackground(id){return backgrounds.some(b=>b.id===id)?id:previous.get(id)||'suave'}
export function effectiveBackground(id,photo){
 const key=normalizeBackground(id);
 if(key==='foto'&&photo)return {...backgrounds[0],claro:photo.light,sky:photo.light?'#ECEFF6':'#151B29'};
 return backgrounds.find(b=>b.id===key&&key!=='foto')||backgrounds[1];
}
export function migrateBackgrounds(state){
 if(state?.perfil)state.perfil.fondo=normalizeBackground(state.perfil.fondo);
 if(state?._onboarding?.d)state._onboarding.d.fondo=normalizeBackground(state._onboarding.d.fondo);
 return state;
}
