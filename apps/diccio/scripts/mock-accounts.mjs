// Browser tests only: every Supabase request is intercepted. No real identities.
export const uid='10000000-0000-4000-8000-000000000001';
export const testUser={id:uid,aud:'authenticated',role:'authenticated',email:'ana@example.test',created_at:'2026-12-16T12:00:00Z',app_metadata:{provider:'email',providers:['email'],diccio_only:true,diccio_email_verified:true},user_metadata:{registro_origen:'diccio'},identities:[{id:'identity-email',user_id:uid,provider:'email',identity_data:{sub:uid,email:'ana@example.test'}}]};
const expires=Math.floor(Date.now()/1000)+3600;
const token=[Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:uid,aud:'authenticated',role:'authenticated',exp:expires})).toString('base64url'),Buffer.from('local-test-signature').toString('base64url')].join('.');
export const testSession={access_token:token,refresh_token:'test-only-refresh',expires_in:3600,expires_at:expires,token_type:'bearer',user:testUser};
export async function mockAccounts(context,{state,authenticated=false,installationOffered=true,rows=new Map()}={}){
 await context.addInitScript(({state,session,installationOffered})=>{
  if(!localStorage.getItem('test:seeded')){
   if(state)localStorage.setItem('diccio:progress:guest',JSON.stringify(state));
   if(session)localStorage.setItem('diccio:auth',JSON.stringify(session));
   if(installationOffered)localStorage.setItem('diccio:install:offered','1');
   localStorage.setItem('test:seeded','1');
  }
 },{state,session:authenticated?testSession:null,installationOffered});
 const calls=[];
 await context.route('**/*.supabase.co/**',async route=>{
  const request=route.request(),url=new URL(request.url()),method=request.method(),headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'};
  if(method==='OPTIONS')return route.fulfill({status:200,headers:{...headers,'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info,prefer,accept-profile,content-profile','Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS'},body:'{}'});
  if(url.pathname.includes('/functions/v1/diccio-auth')){
   const body=request.postDataJSON();calls.push(body);
   if(body.action==='login'||body.action==='verify')return route.fulfill({json:{session:testSession},headers});
   return route.fulfill({json:{sent:true},headers});
  }
  if(url.pathname==='/auth/v1/user')return route.fulfill({json:testUser,headers});
  if(url.pathname==='/auth/v1/logout')return route.fulfill({status:204,headers});
  if(url.pathname.includes('/rest/v1/diccio_progreso')){
   if(method==='GET')return route.fulfill({json:rows.has(uid)?[rows.get(uid)]:[],headers});
   const body=request.postDataJSON();
   if(method==='PATCH'){const expected=Number(url.searchParams.get('revision')?.replace('eq.',''));if(rows.get(uid)?.revision!==expected)return route.fulfill({json:[],headers});rows.set(uid,{...rows.get(uid),...body});}else rows.set(uid,body);
   return route.fulfill({json:[{revision:rows.get(uid).revision}],headers});
  }
  return route.fulfill({status:404,json:{error:'unexpected test request'},headers});
 });
 return calls;
}
export async function login(page,base='http://127.0.0.1:5280'){
 await page.goto(base+'/entrar/correo');await page.locator('#acE').waitFor();await page.locator('#carga').waitFor({state:'detached'});
 await page.locator('#acE').fill(testUser.email);await page.locator('#acP').fill('test-password');await page.locator('#acBtn').click();
 await page.locator('#barra').waitFor({state:'visible'});
}
