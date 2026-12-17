import{execFileSync}from'node:child_process';
const keys=JSON.parse(execFileSync('supabase.exe',['projects','api-keys','--project-ref','zmievixfjefjppofebbh','--output','json'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
const anon=keys.find(k=>k.name==='anon').api_key,service=keys.find(k=>k.name==='service_role').api_key;
const settings=await fetch('https://zmievixfjefjppofebbh.supabase.co/auth/v1/settings',{headers:{apikey:anon}}).then(r=>r.json());
console.log(JSON.stringify({google:settings.external?.google,mailerAutoconfirm:settings.mailer_autoconfirm,signupDisabled:settings.disable_signup}));
const health=await fetch('https://zmievixfjefjppofebbh.supabase.co/functions/v1/diccio-auth',{method:'POST',headers:{Origin:'https://diccio.latido.ch',Authorization:'Bearer '+service,apikey:anon,'Content-Type':'application/json'},body:JSON.stringify({action:'health'})});
console.log('diccio-auth / SMTP:',health.status,await health.text());
if(!health.ok)process.exitCode=1;
for(const origin of ['https://diccio.vercel.app','https://diccio.latido.ch']){
 try{const r=await fetch(origin,{signal:AbortSignal.timeout(15000)});const html=await r.text();console.log(JSON.stringify({url:origin,status:r.status,final:r.url,diccio:html.includes('<title>Diccio de latido.ch</title>')}));}catch{console.log(origin+': DNS/HTTPS pendiente')}
}
