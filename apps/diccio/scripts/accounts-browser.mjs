import{chromium,webkit}from'@playwright/test';import assert from'node:assert/strict';
const base='http://127.0.0.1:5280',rows=new Map(),uid='10000000-0000-4000-8000-000000000001';
const user={id:uid,aud:'authenticated',role:'authenticated',email:'ana@example.test',created_at:'2026-12-16T12:00:00Z',app_metadata:{provider:'email',providers:['email'],diccio_only:true,diccio_email_verified:true},user_metadata:{registro_origen:'diccio'},identities:[{id:'identity-email',user_id:uid,provider:'email',identity_data:{sub:uid,email:'ana@example.test'}}]};
const token=[Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:uid,aud:'authenticated',role:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),Buffer.from('local-test-signature').toString('base64url')].join('.');
for(const [name,engine]of [['chromium',chromium],['webkit',webkit]]){
 rows.clear();const browser=await engine.launch();
 try{
  async function device(){const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',acceptDownloads:true});await ctx.addInitScript(()=>{localStorage.setItem('diccio:progress:guest',JSON.stringify({onb:1,pista:1,perfil:{nombre:'Ana'}}));localStorage.setItem('diccio:install:offered','1')});
   await ctx.route('**/*.supabase.co/**',async route=>{
    const request=route.request(),url=new URL(request.url()),method=request.method(),headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'};
    if(method==='OPTIONS')return route.fulfill({status:200,headers:{...headers,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'},body:'{}'});
    if(url.pathname.includes('/functions/v1/diccio-auth')){const body=request.postDataJSON();if(body.action==='login')return route.fulfill({json:{session:{access_token:token,refresh_token:'test-only-refresh',expires_in:3600,token_type:'bearer',user}},headers});return route.fulfill({json:{sent:true},headers})}
    if(url.pathname==='/auth/v1/user')return route.fulfill({json:user,headers});
    if(url.pathname==='/auth/v1/logout')return route.fulfill({status:204,headers});
    if(url.pathname.includes('/rest/v1/diccio_progreso')){
     if(method==='GET')return route.fulfill({json:rows.has(uid)?[rows.get(uid)]:[],headers});
     const body=request.postDataJSON();if(method==='PATCH'){const expected=Number(url.searchParams.get('revision')?.replace('eq.',''));if(rows.get(uid)?.revision!==expected)return route.fulfill({json:[],headers});rows.set(uid,{...rows.get(uid),...body});}else rows.set(uid,body);
     return route.fulfill({json:[{revision:rows.get(uid).revision}],headers});
    }
    return route.fulfill({status:404,json:{error:'unexpected test request'},headers});
   });return{ctx,page:await ctx.newPage()};
  }
  async function login(page){await page.goto(base+'/entrar/correo');await page.locator('#acE').waitFor();await page.locator('#carga').waitFor({state:'detached'});await page.locator('#acE').fill(user.email);await page.locator('#acP').fill('test-password');await page.locator('#acBtn').click();try{await page.locator('#barra').waitFor({state:'visible'})}catch(error){console.log('Diagnóstico local:',(await page.locator('body').innerText()).slice(-1500));throw error}}
  const a=await device();a.page.setDefaultTimeout(15000);await login(a.page);
  await a.page.locator('#barra [data-v=descubre]').click();await a.page.locator('#feed article').first().locator('[data-a=marcar]').click();await a.page.waitForTimeout(4700);
  assert.ok(rows.get(uid)?.datos.listas.find(l=>l.id==='repaso').ids.length,'el primer dispositivo sincroniza');
  const b=await device();b.page.setDefaultTimeout(15000);await login(b.page);await b.page.locator('#barra [data-v=bolsillo]').click();await b.page.locator('.lpal').first().waitFor();
  await b.page.locator('#barra [data-v=descubre]').click();await b.page.locator('#feed article').first().locator('[data-a=fav]').click();await b.page.waitForTimeout(5500);
  await a.page.evaluate(()=>window.dispatchEvent(new Event('focus')));await a.page.waitForFunction(()=>document.querySelector('#feed [data-a=fav]')?.getAttribute('aria-pressed')==='true');
  await b.page.locator('#barra [data-v=yo]').click();await b.page.locator('[data-a=ajustes]').click();await b.page.locator('[data-a=miCuenta]').click();
  const download=b.page.waitForEvent('download');await b.page.locator('[data-a=accDescargar]').click();assert.equal((await download).suggestedFilename(),'diccio-mis-datos.json');
  await b.page.locator('[data-a=accSalir]').click();await b.page.locator('#hoja [data-a=si]').click();await b.page.locator('[data-a=crearCuenta]').first().waitFor();
  console.log(name+': entrar, dos dispositivos, sincronizar, descargar y cerrar sesión correctos; backend solo en memoria');
 }finally{await browser.close()}
}
