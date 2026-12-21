import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';

for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
  await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1,pista:1}});
  await ctx.route('**/src/runtime.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+`
   window.testWords=()=>{
    const p={...PAL[0],w:'Unterlassungsverfügung',tipo:'die',es:'prohibición',ipa:'unterlasungsferfiugung'};
    POR[p.id]=p;
    abrirTarjetas([p]);
    abrir('<div class="quiz" id="quiz"></div>');
    Q={p:{modo:'significa',w:p,de:1,ops:[p.w,'See','Termin'],lemmas:new Map([[p.w,p]])},max:3,vidas:3,n:10,i:0};
    pintaQuiz();feedback(true);
    abrir('<div class="scr">'+filaPal(p)+notiHTML(p)+'</div>');
    hInfo(p.id);
   };`});
  });
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5280/descubre');
  await page.waitForSelector('#feed .w',{timeout:8000});
  await page.evaluate(()=>window.testWords());
  for(const width of [320,375,390,1280,375]){
   await page.setViewportSize({width,height:812});
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))});
   for(const sel of ['.pal .word-line','.flash .word-line','.prompt .word-line','.op .word-line','.fb .word-line','.lpal .lema','.noti .word-line','#hoja .fi-w']){
    const metrics=await page.locator(sel).first().evaluate(el=>[el.clientWidth,el.scrollWidth,getComputedStyle(el).whiteSpace,el.getBoundingClientRect().right]);
    assert.ok(metrics[0]>0&&metrics[1]<=metrics[0]+1&&metrics[2]==='nowrap'&&metrics[3]<=width+1,[engine.name(),sel,width,...metrics].join(' '));
   }
  }
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}
