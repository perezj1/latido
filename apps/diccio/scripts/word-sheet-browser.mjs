import {chromium,webkit} from '@playwright/test';
import {mockAccounts} from './mock-accounts.mjs';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';

const root='output/diccio/28',design='http://127.0.0.1:8000/disenos/diccio.html';
await mkdir(root+'/referencia',{recursive:true});
const fonts=await Promise.all([300,400,500,600,700,800].map(async weight=>{
 const data=await readFile('node_modules/@fontsource/poppins/files/poppins-latin-'+weight+'-normal.woff2');
 return `@font-face{font-family:Poppins;font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')})}`;
}));
const setup=`
window.sheetTest=(word,theme)=>{
 S.aj.tema=theme;S.aj.color=true;aplicarTema();
 const p=PAL.find(p=>p.w===word);
 if(!p)throw Error('Missing '+word);
 delete S.w[p.id];hInfo(p.id);
};`;
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
  const state={v3:1,onb:1,pista:1,listas:[{id:'repaso',n:'Para repasar',ids:['Velo']}],perfil:{nivel:'A1',fondo:'suave',dia:5},aj:{tema:'dia',color:true}};
  await mockAccounts(ctx,{authenticated:true,state});
  await ctx.addInitScript(state=>{
   if(location.port==='8000')localStorage.setItem('diccio-latido-v1',JSON.stringify({...state,cuenta:{correo:'ana@example.test'}}));
   window.heard=[];
   Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices:()=>[{lang:'de-CH'}],speak(u){window.heard.push(u.text);u.onend()}}});
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
  },state);
  await ctx.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:fonts.join('\n')}));
  await ctx.route(design,async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace('function hInfo(id){',setup+'\nfunction hInfo(id){')});
  });
  await ctx.route('**/src/runtime.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+setup+`
    window.expression=()=>{POR.sample={id:'sample',w:'Guten Tag',es:'buenos días',tipo:'e',ex:'',ej:'',alt:''};hInfo('sample')};
    window.answer=()=>{const p=POR.Velo;abrir('<div id="quiz" class="quiz"></div>');Q={p:{modo:'significa',w:p},i:0,n:10,vidas:3};feedback(true)};
   `});
  });
  const app=await ctx.newPage(),ref=engine===chromium?await ctx.newPage():null,errors=[];
  const pages=[app,ref].filter(Boolean);
  const both=fn=>Promise.all(pages.map(fn));
  await both(async p=>{
   p.setDefaultTimeout(5000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(p===app?'http://127.0.0.1:5280/descubre':design+'#descubre');
   await p.locator('#feed .pal').first().waitFor();
   await p.locator('#carga').waitFor({state:'detached'});
   await p.evaluate(()=>document.fonts.ready);
  });
  const sheet=app.locator('#hoja .fi');
  await both(async p=>{
   await p.locator('#feed .pal [data-a=mas]').first().click();
   await p.locator('#hoja [data-a=info]').click();
   await p.locator('#hoja .fi').waitFor();
  });
  for(const [width,height] of [[375,812],[390,844],[375,667],[1280,900]]){
   await both(p=>p.setViewportSize({width,height}));
   for(const theme of ['dia','noche'])for(const word of ['Velo','Aufenthaltsbewilligung','gehen','Ausweis','Grüezi']){
    const name=[width+'x'+height,theme,word].join('-');
    await both(async p=>{
     await p.evaluate(([word,theme])=>window.sheetTest(word,theme),[word,theme]);
     await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
     if(ref)await p.screenshot({path:root+(p===ref?'/referencia/':'/')+name+'.png',animations:'disabled'});
    });
    const title=sheet.locator('.fi-w');
    assert.equal(await sheet.locator('.fi-pr').evaluate(n=>n.offsetHeight),36);
    if(theme==='noche'&&word==='Velo')assert.equal(await sheet.locator('.art').evaluate(n=>getComputedStyle(n).color),'rgb(125, 235, 207)');
    assert.equal(await title.innerText(),word);
    const [size,extra,lines]=await title.evaluate(el=>[parseFloat(getComputedStyle(el).fontSize),el.scrollWidth-el.clientWidth,el.clientHeight/parseFloat(getComputedStyle(el).lineHeight)]);
    assert.ok(extra<=1&&lines<1.1,name+' '+[size,extra,lines]);
    if(word==='Velo'||word==='Aufenthaltsbewilligung')assert.equal(size,word==='Velo'?38:24,name);
    assert.equal(await sheet.locator('.esquina').count(),Number(['Velo','Aufenthaltsbewilligung','Grüezi'].includes(word)));
    assert.equal(await sheet.locator('.art').count(),Number(!['gehen','Grüezi'].includes(word)));
    assert.ok(await app.locator('#hoja .panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1),name);
    if(word==='gehen'||word==='Velo')assert.equal(await sheet.locator('.fi-f').first().innerText().then(t=>t.replace(/\s+/g,' ')),word==='gehen'?'Pasado ist gegangen':'Plural die Velos');
    const chip=sheet.locator('.estado'),help=await chip.getAttribute('title');
    assert.ok(help&&(await chip.getAttribute('aria-label')).includes(help)&&!(await sheet.innerText()).includes(help));
   }
   console.log(engine.name(),width,height,'OK');
  }
  await app.evaluate(()=>window.expression());
  assert.equal(await sheet.locator('.art,.fi-det,.esquina').count(),0);
  assert.equal(await sheet.locator('.fi-pr').innerText(),'Escuchar');
  await app.keyboard.press('Escape');
  await app.evaluate(()=>window.answer());
  await app.locator('.answer-word').click();
  assert.equal(await sheet.locator('.fi-pr').getAttribute('aria-label'),'Escuchar das Velo');
  assert.deepEqual(await app.evaluate(()=>window.heard),[]);
  await app.keyboard.press('Tab');
  await app.keyboard.press('Shift+Tab');
  for(const action of ['decir','aLista','marcar']){
   assert.ok(await app.evaluate(a=>document.activeElement.dataset.a===a&&document.activeElement.matches(':focus-visible')&&getComputedStyle(document.activeElement).outlineStyle!=='none',action),action);
   if(action==='decir')await app.keyboard.press('Enter');
   await app.keyboard.press('Tab');
  }
  assert.deepEqual(await app.evaluate(()=>window.heard),['das Velo']);
  // Keep each session alive until the mocked progress requests have finished.
  const bag=await ctx.newPage(),notification=await ctx.newPage();
  for(const page of [bag,notification]){
   page.setDefaultTimeout(6000);
   page.on('pageerror',e=>errors.push(e.message));
  }
  await bag.goto('http://127.0.0.1:5280/mochila');
  await bag.locator('.lpal [data-a=info][data-v=Velo]').first().click();
  assert.equal(await bag.locator('#hoja .fi-w').innerText(),'Velo');
  assert.equal(await bag.locator('.ficha-acc [data-a=marcar]').getAttribute('aria-pressed'),'true');
  await notification.goto('http://127.0.0.1:5280/descubre?palabra=gehen');
  assert.equal(await notification.locator('#hoja .fi-w').innerText(),'gehen');
  assert.deepEqual(await notification.evaluate(()=>window.heard),[]);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
