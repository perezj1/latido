import test from 'node:test';
import assert from 'node:assert/strict';
import { backgrounds, normalizeBackground, migrateBackgrounds } from '../src/backgrounds.js';
import { mergeProgress, createPersistence } from '../src/progress.js';

test('ocho fondos gratuitos en el orden del diseño; Claro y Nieve son claros',()=>{
 assert.deepEqual(backgrounds.map(b=>b.t),['Claro','Oscuro','Alpes de noche','Amanecer en el lago','Nieve','Bosque y niebla','Ciudad de noche','Colores de Latido']);
 assert.equal(new Set(backgrounds.map(b=>b.id)).size,8);
 assert.ok(backgrounds.every(b=>b.libre));
 assert.deepEqual(backgrounds.filter(b=>b.claro).map(b=>b.id),['suave','nieve']);
});
test('Azul Latido local y el borrador de bienvenida pasan a Claro sin perder datos',()=>{
 const state={perfil:{nombre:'Álex',fondo:'azul'},_onboarding:{i:8,d:{fondo:'azul'}},listas:[{id:'repaso',ids:['haus']}]};
 const storage={getItem:key=>key==='diccio:progress:guest'?JSON.stringify(state):null};
 const loaded=createPersistence(storage).load({});
 assert.equal(loaded.perfil.fondo,'suave');assert.equal(loaded._onboarding.d.fondo,'suave');
 assert.equal(loaded.perfil.nombre,'Álex');assert.deepEqual(loaded.listas,state.listas);
 assert.equal(state.perfil.fondo,'azul');
});
test('Azul Latido de la cuenta se normaliza al fusionar, también tras un reinicio',()=>{
 const remote={perfil:{fondo:'azul'},favs:['haus'],_sync:{clocks:{perfil:20}}};
 const merged=mergeProgress({perfil:{fondo:'nieve'},_sync:{clocks:{perfil:10}}},remote);
 assert.equal(merged.perfil.fondo,'suave');assert.deepEqual(merged.listas[0].ids,['haus']);
 assert.equal(mergeProgress({}, {...remote,_sync:{resetAt:30}}).perfil.fondo,'suave');
 assert.equal(remote.perfil.fondo,'azul');
 for(const {id}of backgrounds)assert.equal(normalizeBackground(id),id);
 assert.equal(migrateBackgrounds(null),null);
});
