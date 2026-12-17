import test from 'node:test';
import assert from 'node:assert/strict';
import {topo} from '../src/topography.js';
import {invite,shareMessage,whatsappUrl,emailUrl} from '../src/share.js';

test('cada etapa conserva sus dos cerros y alterna el lado de las cimas',()=>{
  for(let stage=0;stage<8;stage++){
    const map=topo(stage,764);
    assert.equal(map,topo(stage,764));
    assert.equal(map.match(/Z"/g).length,14);
    assert.equal(map.match(/class="maestra"/g).length,4);
    const peaks=[...map.matchAll(/translate\(([-.\d]+) [^)]+\).*?<text y="17">(\d+)<\/text>/g)];
    assert.equal(peaks.length,2);
    for(const [i,[,x,elevation]] of peaks.entries()){
      assert.equal(+x<170,(stage+i)%2===0);
      assert.ok(+elevation>=900&&+elevation<=2900&&+elevation%10===0);
    }
  }
});

test('WhatsApp y correo llevan el mensaje completo y la dirección pública',()=>{
  const wa=new URL(whatsappUrl),mail=new URL(emailUrl);
  assert.equal(wa.origin,'https://wa.me');
  assert.equal(mail.protocol,'mailto:');
  assert.equal(mail.searchParams.get('subject'),'Aprende alemán con Diccio');
  assert.equal(shareMessage,invite.text+' https://diccio.latido.ch');
  assert.equal(wa.searchParams.get('text'),shareMessage);
  assert.equal(mail.searchParams.get('body'),shareMessage);
  for(const link of [whatsappUrl,emailUrl]){
    assert.ok(link.includes('alem%C3%A1n'));
    assert.ok(link.endsWith('https%3A%2F%2Fdiccio.latido.ch'));
  }
});
