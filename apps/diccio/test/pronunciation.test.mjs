import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseGermanVoice,createPronunciation} from '../src/pronunciation.js';
const voices=[{name:'Hedda',lang:'de-DE'},{name:'Deutsch Schweiz',lang:'de-CH'},{name:'English',lang:'en-US',default:true}];
test('voz automática: Suiza, Alemania, otro alemán; nunca otro idioma',()=>{
 assert.equal(chooseGermanVoice(voices).lang,'de-CH');
 assert.equal(chooseGermanVoice(voices.filter(v=>v.lang!=='de-CH')).lang,'de-DE');
 assert.equal(chooseGermanVoice([{lang:'de-AT'}]).lang,'de-AT');
 assert.equal(chooseGermanVoice([{lang:'en-US'}]),null);
});
test('ignora el género antiguo y conserva velocidad, sin preguntar después de escuchar',async()=>{
 let current;const notices=[];
 const engine=createPronunciation({getPreferences:()=>({voz:'femenina',vel:.75}),synth:{getVoices:()=>voices,cancel(){},speak(u){current=u}},Utterance:class{},onStatus:s=>notices.push(s)});
 const speaking=engine.speak('Hallo');assert.equal(current.voice.lang,'de-CH');assert.equal(current.rate,.75);current.onend();assert.equal(await speaking,true);assert.deepEqual(notices,[]);
});
test('sin API o sin voz alemana informa sin romper la app',async()=>{
 for(const synth of [null,{getVoices:()=>[{lang:'es-ES'}],cancel(){}}]){
  const notices=[],engine=createPronunciation({synth,Utterance:class{},onStatus:s=>notices.push(s)});
  assert.equal(engine.supported(),false);assert.equal(await engine.speak('Hallo'),false);assert.match(notices[0],/voz en alemán/);
 }
});
test('espera la lista de voces si el navegador la carga tarde',async()=>{
 const events=new EventTarget();let loaded=false,current;
 const synth={getVoices:()=>loaded?voices:[],cancel(){},speak(u){current=u},addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events)};
 const engine=createPronunciation({synth,Utterance:class{}}),speaking=engine.speak('Hallo');loaded=true;events.dispatchEvent(new Event('voiceschanged'));await Promise.resolve();current.onend();assert.equal(await speaking,true);
});
test('cancelar no avisa de error; un fallo real de reproducción sí',async()=>{
 let current;const notices=[],engine=createPronunciation({synth:{getVoices:()=>voices,cancel(){},speak(u){current=u}},Utterance:class{},onStatus:s=>notices.push(s)});
 const first=engine.speak('Hallo');engine.cancel();assert.equal(await first,false);assert.deepEqual(notices,[]);
 const second=engine.speak('Guten Tag');current.onerror();assert.equal(await second,false);assert.match(notices[0],/No se pudo/);
});
