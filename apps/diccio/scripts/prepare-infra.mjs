import {readFile,writeFile}from'node:fs/promises';import {execFileSync}from'node:child_process';
const root=new URL('../',import.meta.url),repo=new URL('../../',root);
// Read existing reference implementation through Git; never modify Protege.
for(const name of ['handler.mjs','index.ts']){
 let source=execFileSync('git',['show',`protege:supabase/functions/protege-auth/${name}`],{cwd:repo,encoding:'utf8'}).replaceAll('protege','diccio').replaceAll('Protege','Diccio').replaceAll('PROTEGE','DICCIO');
 source=source.replaceAll('http://localhost:8080','http://localhost:5280').replaceAll('http://127.0.0.1:8080','http://127.0.0.1:5280').replaceAll('https://latido-diccio.vercel.app','http://127.0.0.1:5281');
 source=source.replaceAll('"/experiencia"','"/descubre"').replaceAll('"/cuenta-tu-experiencia"','"/bolsillo"').replaceAll('"/radar"','"/yo"');
 source=source.replace('(origin.startsWith("http:") ? "?live=1" : "")','""');
 source=source.replaceAll('canonical + "/confirmar','canonical + "/auth/callback').replaceAll('"/confirmar#token_hash="','"/auth/callback#token_hash="');
 source=source.replace('"/auth/callback#token_hash="','(type === "recovery" ? "/auth/restablecer#token_hash=" : "/auth/callback#token_hash=")');
 if(name==='handler.mjs'){
  source=source.replace('if (body.action === "google_start") {',`if (body.action === 'delete_data') {
    const token=(req.headers.get('authorization')||'').replace(/^Bearer /,'');
    const who=await admin.auth.getUser(token);if(who.error||!who.data.user)return respond({error:'Entra para borrar tus datos.'},401);
    const current=await admin.from('diccio_progreso').select('revision').eq('user_id',who.data.user.id).maybeSingle();
    const resetAt=Date.now(),saved=await admin.from('diccio_progreso').upsert({user_id:who.data.user.id,datos:{_sync:{resetAt}},revision:(current.data?.revision||0)+1});
    if(saved.error)return respond({error:'No se pudo borrar el progreso. Inténtalo de nuevo.'},503);return respond({deleted:true,resetAt});
  }
  if(body.action==='resend')body.action='request';
  if(body.action==='signup'&&body.terms!==true)return respond({error:'Acepta las condiciones para crear tu cuenta.'},400);
  if (body.action === "google_start") {`);
  source=source.replace('const raw = await req.text();',`const installed=await admin.from('diccio_progreso').select('user_id').limit(0);
      if(installed.error)return respond({error:'El acceso estará disponible en breve. Puedes seguir sin cuenta.'},503);
      const raw = await req.text();`);
  // Prevent account creation through the resend endpoint. Confirmation of an
  // existing unconfirmed account uses the signup email already issued.
  source=source.replace('const type =\n',`if(body.action==='request'){
      const existing=await admin.rpc('diccio_mail_exists',{p_email:email});
      if(existing.error||existing.data!==true)return respond({sent:true});
    }
    const type =\n`);
 }
 await writeFile(new URL('infra/supabase/functions/diccio-auth/'+name,root),source);
}
console.log('Función exclusiva diccio-auth preparada; sin desplegar.');
