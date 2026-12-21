import test from 'node:test';
import assert from 'node:assert/strict';
import {sheetTitleSize,sheetSpeech,singleWord,lema,renderLema,renderTitle,spoken,titleSize,toggleExample} from '../src/lema.js';
import {buildQuestion} from '../src/game-rules.js';

const see={w:'See',tipo:'der',es:'lago',id:1};
test('Los sustantivos se leen como en el diccionario y se pronuncian sin artículo',()=>{
 assert.equal(lema(see),'See, der');
 assert.equal(spoken(see),'See');
 assert.match(renderLema(see),/<b>See,<\/b> <span class="art der">der<\/span>/);
 assert.match(renderLema(see,false),/class="art">der/);
 assert.equal(titleSize({w:'Regenbogen',tipo:'der'}),50);
 assert.equal(titleSize({w:'Aufenthaltsbewilligung',tipo:'die'}),25);
});
test('Verbos, adjetivos y expresiones sin coma ni artículo, también en palabras creadas',()=>{
 for(const [w,tipo] of [['gehen','v'],['schön','a'],['Guten Tag!','e']]){
  assert.equal(lema({w,tipo}),w);
  assert.equal(spoken({w,tipo}),w);
  assert.ok(!renderLema({w,tipo}).includes('art'));
 }
 assert.ok(renderLema({w:'<img>',tipo:'das'}).includes('&lt;img&gt;,'));
});
test('El botón solo despliega su propia frase y sincroniza nombre y estado',()=>{
 const example={hidden:true},attrs={'aria-controls':'ej-3','aria-expanded':'false'};
 const button={ownerDocument:{getElementById:id=>id==='ej-3'?example:null},getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v};
 for(const open of [true,false]){
  toggleExample(button);
  assert.equal(example.hidden,!open);
  assert.equal(attrs['aria-expanded'],String(open));
  assert.equal(attrs['aria-label'],open?'Ocultar la frase':'Ver en una frase');
  assert.equal(button.title,attrs['aria-label']);
 }
});
test('El juego de artículos no filtra el artículo en el enunciado',()=>{
 const bank=[see,{id:2,w:'Haus',tipo:'das',es:'casa'},{id:3,w:'Stadt',tipo:'die',es:'ciudad'}];
 assert.equal(buildQuestion('articulo',see,bank).main,'See');
 assert.equal(buildQuestion('significa',see,bank).main,'See, der');
 for(const game of ['dice','escucha']){
  const q=buildQuestion(game,see,bank);
  assert.equal(q.ok,'See, der');
  assert.deepEqual(q.ops.map(answer=>lema(q.lemmas.get(answer))),q.ops);
 }
});

test('El título separa la píldora y calcula el tamaño solo con la palabra',()=>{
 assert.equal(renderTitle(see),'<span class="art der">der</span> <span class="word-line">See</span>');
 assert.equal(renderTitle(see,false),'<span class="art">der</span> <span class="word-line">See</span>');
 assert.equal(renderTitle({tipo:'v',w:'gehen'}),'<span class="word-line">gehen</span>');
 assert.equal(singleWord('una frase'),'una frase');
 assert.equal(singleWord('organizar'),'<span class="word-line">organizar</span>');
 assert.equal(titleSize({tipo:'das',w:'Wochenende'}),50);
 assert.equal(titleSize({tipo:'die',w:'a'.repeat(30)}),24);
});

test('Ficha: tamaño por longitud y artículo solo en su audio',()=>{
 assert.equal(sheetTitleSize('Velo'),38);
 assert.equal(sheetTitleSize('Aufenthaltsbewilligung'),24);
 assert.equal(sheetTitleSize('Verfahrensmangel'),27);
 const noun={w:'Velo',tipo:'das'};
 assert.equal(sheetSpeech(noun),'das Velo');
 assert.equal(spoken(noun),'Velo');
 assert.equal(sheetSpeech({w:'gehen',tipo:'v'}),'gehen');
});
