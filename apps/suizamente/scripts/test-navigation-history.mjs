import assert from 'node:assert/strict'
import {transientGameRoute,previousScreenIndex,readScreenHistory} from '../game/navigationHistory.js'
for(const path of ['/suizamente/perfil/editar','/suizamente/perfil/nuevo','/suizamente/proponer','/suizamente/verdadero','/suizamente/verdadero/abc','/suizamente/masmenos/abc','/suizamente/partida/abc?continuar=1','/suizamente/minuto/abc','/suizamente/espejo/abc','/suizamente/misterio','/suizamente/wortli','/suizamente/negocios/alta','/suizamente/negocios/abc/datos'])assert.equal(transientGameRoute(path),true,path)
for(const path of ['/suizamente','/suizamente/album','/suizamente/tienda','/suizamente/perfil','/suizamente/amigos','/suizamente/nueva','/suizamente/nueva/ruleta','/suizamente/minuto','/suizamente/espejo','/suizamente/primera-vez?paso=1'])assert.equal(transientGameRoute(path),false,path)
const entries={0:{path:'/suizamente'},1:{path:'/suizamente/perfil'},2:{path:'/suizamente/perfil/editar',transient:true},3:{path:'/suizamente/perfil'}}
assert.equal(previousScreenIndex(entries,3,'/suizamente/perfil'),0,'Skip submitted form and repeated destination')
assert.equal(previousScreenIndex({...entries,1:{path:'/suizamente/amigos'}},3,'/suizamente/perfil'),1,'Preserve useful screens')
assert.equal(previousScreenIndex({},4,'/suizamente/tienda'),0,'Missing history safely returns Home')
assert.deepEqual(readScreenHistory({getItem:()=>'{"0":{"path":"/suizamente"},"1":{"path":"https://outside.test"}}'}),{0:{path:'/suizamente'}})
console.log('PASS: Back skips forms and quiz sessions while preserving ordinary screens and Home')
