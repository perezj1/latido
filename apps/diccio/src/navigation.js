export const sectionPaths={descubre:'/descubre',palabras:'/descubre',juegos:'/juega',juega:'/juega',ruta:'/ruta',bolsillo:'/mochila',mochila:'/mochila',yo:'/yo'};
export const legacyPaths={'/':'/descubre','/inicio':'/descubre','/palabras':'/descubre','/juegos':'/juega','/bolsillo':'/mochila','/juega/juegos':'/juega','/juega/retos':'/juega','/juega/ruta':'/ruta'};
export function canonicalPath(path){const clean=String(path||'/').split(/[?#]/)[0].replace(/\/+$/,'')||'/';return legacyPaths[clean]||clean}
export function sectionPath(section){return sectionPaths[section]||canonicalPath('/'+({camino:'ruta',juega:'juegos',practicar:'juegos',temas:'palabras',perfil:'yo'}[section]||section))}
export function sectionForPath(path){const canonical=canonicalPath(path);return Object.keys(sectionPaths).find(key=>sectionPaths[key]===canonical)||null}
