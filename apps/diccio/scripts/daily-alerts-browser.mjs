import {chromium} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch();
try{
 const context=await browser.newContext({viewport:{width:375,height:812},permissions:['notifications']});
 const now=new Date(),time=now.toTimeString().slice(0,5);
 await mockAccounts(context,{authenticated:true,state:{v3:1,onb:1,perfil:{nivel:'B1',aviso:{on:false,npal:true,pal:1,desde:time,hasta:time}}}});
 await context.addInitScript(()=>{
  Object.defineProperty(Notification,'permission',{get:()=> 'granted'});
  window.received=[];
  ServiceWorkerRegistration.prototype.showNotification=async function(title,options){window.received.push({title,...options})};
 });
 const page=await context.newPage();page.setDefaultTimeout(12000);
 await page.clock.setFixedTime(now);
 await page.goto('http://127.0.0.1:5281/descubre');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.click('#barra [data-v=yo]');
 await page.click('[data-a=cmpHoja]');
 await page.locator('.cmp-chips button').nth(2).click();
 await page.locator('#cmp').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 assert.ok(await page.locator('#cmp').evaluate(e=>{
  const inside=e.querySelector('.cmp-chips').getBoundingClientRect(),outside=e.closest('.panel').getBoundingClientRect();
  return inside.left-outside.left>=14&&outside.right-inside.right>=14;
 }));
 await mkdir('output/diccio/21',{recursive:true});
 await page.screenshot({path:'output/diccio/21/comparacion.png'});
 await page.keyboard.press('Escape');
 await page.click('[data-a=avisos]');await page.click('[data-a=avisosLocal]');
 await page.waitForFunction(()=>window.received.length===1);
 const [message]=await page.evaluate(()=>window.received);
 assert.ok(message.title&&message.body&&message.data.word);
 await page.click('[data-a=avisosLocal]');
 await page.click('[data-a=avisosLocal]');
 await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>window.received.length),1);
 console.log('Aviso local, deduplicación y márgenes correctos');
}finally{await browser.close()}
