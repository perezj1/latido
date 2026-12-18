import test from 'node:test';
import assert from 'node:assert/strict';
import {selectorLabel,topicSelection,toggleAllTopics} from '../src/topic-selection.js';
import {PAGO,contentAvailable} from '../src/features.js';
import {mergeProgress} from '../src/progress.js';
import {readFile} from 'node:fs/promises';
test('Seleccionar todos, quitar todos y contador al tocar un tema',()=>{
 const ids=['a','b','c'];let selected=['a'];
 assert.deepEqual(topicSelection(selected,ids),{count:1,total:3,all:false});
 selected=toggleAllTopics(selected,ids);assert.deepEqual(selected,ids);
 assert.deepEqual(topicSelection(selected,ids),{count:3,total:3,all:true});
 selected=selected.filter(id=>id!=='b');assert.deepEqual(topicSelection(selected,ids),{count:2,total:3,all:false});
 selected=toggleAllTopics(selected,ids);selected=toggleAllTopics(selected,ids);assert.deepEqual(selected,[]);
});
test('la selección masiva no duplica ni borra temas ajenos a esa pantalla',()=>{
 const ids=['a','b','a'];assert.deepEqual(toggleAllTopics(['otro','a'],ids),['otro','a','b']);
 assert.deepEqual(toggleAllTopics(['otro','a','b'],ids),['otro']);
 assert.deepEqual(topicSelection(['otro','a','a'],ids),{count:1,total:2,all:false});
});
test('PAGO=false permite todos los temas, fondos y letras sin Plus',async()=>{
 assert.equal(PAGO,false);
 const data=JSON.parse(await readFile(new URL('../src/data/temas.json',import.meta.url),'utf8'));
 for(const topic of data.temas)assert.ok(contentAvailable({libre:topic.gratis},false));
 assert.ok(contentAvailable({libre:false},false));assert.ok(contentAvailable({},false));
});
test('plus antiguo se conserva al fusionar dispositivos; no cambia el acceso gratuito',()=>{
 assert.equal(mergeProgress({plus:false},{plus:true}).plus,true);
 assert.equal(mergeProgress({plus:true},{plus:false}).plus,true);
 assert.equal(mergeProgress({plus:false},{plus:false}).plus,false);
 assert.ok(contentAvailable({libre:false},false));assert.ok(contentAvailable({libre:false},true));
});

test('la media pastilla resume solo los temas disponibles o la situación elegida',()=>{
 const ids=['a','b','c','d','e'];
 const label=(selected,situation)=>selectorLabel(situation,selected,ids);
 assert.equal(label([]),'Todos los temas');
 assert.equal(label(ids),'Todos los temas');
 assert.equal(label(['a','a','A1']),'1 tema');
 assert.equal(label(ids.slice(1)),'4 temas');
 assert.equal(label(ids,'Ir al médico'),'Ir al médico');
 assert.equal(label([],'Entrevista de trabajo'),'Entrevista de trabajo');
});
