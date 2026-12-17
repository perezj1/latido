// These identifiers are stable because they are stored in local/account progress.
export const backgrounds=[
 {id:'suave',t:'Claro',libre:1,claro:1},
 {id:'oscuro',t:'Oscuro',libre:1},
 {id:'alpes',t:'Alpes de noche',libre:1},
 {id:'lago',t:'Amanecer en el lago',libre:1},
 {id:'nieve',t:'Nieve',libre:1,claro:1},
 {id:'bosque',t:'Bosque y niebla',libre:1},
 {id:'ciudad',t:'Ciudad de noche',libre:1},
 {id:'banda',t:'Colores de Latido',libre:1},
];
export function normalizeBackground(id){return backgrounds.some(background=>background.id===id)?id:'suave'}
export function migrateBackgrounds(state){
 if(state?.perfil)state.perfil.fondo=normalizeBackground(state.perfil.fondo);
 if(state?._onboarding?.d)state._onboarding.d.fondo=normalizeBackground(state._onboarding.d.fondo);
 return state;
}
