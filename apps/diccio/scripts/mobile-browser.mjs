import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {mockAccounts} from './mock-accounts.mjs';

const base=process.env.DICCIO_PREVIEW_URL||'http://127.0.0.1:5281';
const folder=new URL('../output/diccio/barras-movil/',import.meta.url);
await mkdir(folder,{recursive:true});
async function ready(page){
 await page.locator('#barra').waitFor({state:'visible'});
 await page.locator('#carga').waitFor({state:'detached'});
 await page.evaluate(()=>document.fonts.ready);
}
async function navFits(page){
 await page.waitForFunction(()=>{
  const nav=document.querySelector('#barra');
  const bottom=visualViewport.height-11;
  return nav.getBoundingClientRect().bottom<=bottom && [...nav.querySelectorAll('.lb')].every(el=>el.getBoundingClientRect().bottom<=bottom&&el.clientHeight>0);
 });
}
async function dragDown(page,cdp){
 const target=page.locator('#feed');
 for(const [event,y] of [['touchStart',170],['touchMove',220],['touchMove',280],['touchMove',350],['touchEnd',350]]){
  const touches=event==='touchEnd'?[]:[{x:145,y}];
  if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:event,touchPoints:touches});
  else await target.dispatchEvent(event.toLowerCase(),{bubbles:true,cancelable:true,touches:touches.map(p=>({clientX:p.x,clientY:p.y}))});
 }
}
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();
 try{
  for(const theme of ['dia','noche'])for(const [width,height] of [[390,844],[375,667],[1280,900]]){
   const mobile=width<620;
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
   const dark=theme==='dia';
   await mockAccounts(ctx,{authenticated:true,state:{v3:1,onb:1,pista:0,perfil:{nombre:'Ana',nivel:'B1',dia:99,fondo:dark?'oscuro':'nieve'},aj:{tema:theme}}});
   if(mobile)await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
   const page=await ctx.newPage(),errors=[];
   let unloading=false;
   page.on('pageerror',e=>{
    // WebKit cancels the outgoing page's visibilitychange flush during reload.
    if(unloading&&name==='webkit'&&e.message.includes('/rest/v1/diccio_progreso?')&&e.message.endsWith('due to access control checks.'))return;
    errors.push(e.message);
   });
   page.setDefaultTimeout(8000);
   const shot=label=>page.screenshot({path:fileURLToPath(new URL([name,theme,width,label].join('-')+'.png',folder))});
   const color=()=>page.locator('meta[name=theme-color]').getAttribute('content');
   const cdp=mobile&&name==='chromium'?await ctx.newCDPSession(page):null;
   if(cdp&&width===390)await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:38,bottom:32}});
   await page.goto(base+'/descubre');await ready(page);
   const saved=page.waitForResponse(r=>r.url().includes('/rest/v1/diccio_progreso')&&r.request().method()==='PATCH'&&r.ok());
   unloading=true;await page.reload();unloading=false;
   await saved;await ready(page);await navFits(page);
   assert.equal(await color(),dark?'#1A2034':'#F3F5F9');
   const hint=await page.locator('.pista').boundingBox();
   const card=await page.locator('.pcard').first().boundingBox();
   assert.ok(card.y+card.height<=hint.y-6);
   assert.ok(hint.y+hint.height<(await page.locator('#barra .centro .ico').boundingBox()).y);
   await shot('recarga');
   if(mobile){
    let navigations=0;page.on('framenavigated',frame=>{if(frame===page.mainFrame())navigations++});
    await dragDown(page,cdp);await page.waitForTimeout(300);
    assert.equal(navigations,0);assert.equal(await page.locator('.pull-refresh').count(),0);
    // Reproduce a visible viewport shorter than the initial layout after resume.
    await page.evaluate(h=>{
     Object.defineProperty(visualViewport,'height',{value:h,configurable:true});
     visualViewport.dispatchEvent(new Event('resize'));
    },height-56);
    await navFits(page);
    await page.evaluate(()=>{delete visualViewport.height;window.dispatchEvent(new Event('pageshow'))});
    await page.waitForFunction(h=>document.querySelector('#root').offsetHeight===h,height);
   }
   await page.locator('#barra [data-v=yo]').click();await navFits(page);
   assert.equal(await color(),theme==='dia'?'#F4F6FB':'#131722');
   await page.locator('[data-a=eligeNivel]').click();
   const button=page.locator('#hoja [data-a=test]'),list=page.locator('.level-list');
   const start=await button.boundingBox();
   assert.ok(start.height>=76&&start.y+start.height<=height-17);
   await shot('nivel');
   await list.evaluate(el=>el.scrollTop=el.scrollHeight);
   assert.deepEqual(await button.boundingBox(),start);
   const c2=await list.locator('[data-v=C2]').boundingBox();
   assert.ok(c2.y+c2.height<=start.y);
   await shot('nivel-c2');
   await button.click();await page.locator('#quiz .op').first().waitFor();
   assert.deepEqual(errors,[]);await ctx.close();
   console.log(name,theme,width,'OK');
  }
 }finally{await browser.close()}
}
