import{readFile,mkdir,writeFile}from'node:fs/promises';
const root=new URL('../',import.meta.url),audit=JSON.parse(await readFile(new URL('.env.supabase-audit.json',root),'utf8'));
const original=audit.changes.find(c=>c.path.join('.')==='auth.additional_redirect_urls').remote;
const extra=['https://diccio.latido.ch/auth/callback','https://diccio.latido.ch/auth/restablecer'];
for(const origin of ['http://localhost:5280','http://127.0.0.1:5280','http://localhost:5281','http://127.0.0.1:5281'])for(const path of ['/auth/callback','/auth/restablecer'])extra.push(origin+path);
const all=[...new Set([...original,...extra])];await mkdir(new URL('.vercel/auth-config/supabase/',root),{recursive:true});
await writeFile(new URL('.vercel/auth-config/supabase/config.toml',root),'project_id = "diccio-auth-config"\n[auth]\nadditional_redirect_urls = '+JSON.stringify(all)+'\n');
await writeFile(new URL('infra/redirects-added.json',root),JSON.stringify({added:extra,preserved:original},null,2));
console.log('Preparados '+extra.length+' retornos; conservados los '+original.length+' existentes.');
