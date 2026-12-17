import{readFile,writeFile,mkdir,cp}from'node:fs/promises';import{execFileSync}from'node:child_process';import path from'node:path';import os from'node:os';
import{fileURLToPath}from'node:url';
const root=new URL('../',import.meta.url),team='jobsauns-projects-667a520b';
const auth=JSON.parse(await readFile(path.join(os.homedir(),'AppData/Roaming/com.vercel.cli/Data/auth.json'),'utf8'));
const api=async(route,method='GET',body)=>{const response=await fetch('https://api.vercel.com'+route+(route.includes('?')?'&':'?')+'teamId='+team,{method,headers:{Authorization:'Bearer '+auth.token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const data=await response.json();if(!response.ok)throw new Error(method+' '+route+': '+JSON.stringify(data.error));return data};
const project=await api('/v9/projects/diccio');
if(process.argv.includes('--configure')){
 await api('/v9/projects/'+project.id,'PATCH',{framework:'vite',rootDirectory:'apps/diccio',nodeVersion:'22.x',installCommand:'npm ci',buildCommand:'npm run build',outputDirectory:'dist'});
 const keys=JSON.parse(execFileSync('supabase.exe',['projects','api-keys','--project-ref','zmievixfjefjppofebbh','--output','json'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
 const anon=keys.find(k=>k.name==='anon')?.api_key;if(!anon)throw new Error('No se encontró la clave pública.');
 await writeFile(new URL('.env.local',root),'VITE_SUPABASE_URL=https://zmievixfjefjppofebbh.supabase.co\nVITE_SUPABASE_ANON_KEY='+anon+'\n');
 await api('/v10/projects/'+project.id+'/env?upsert=true','POST',[{key:'VITE_SUPABASE_URL',value:'https://zmievixfjefjppofebbh.supabase.co',type:'plain',target:['production','preview']},{key:'VITE_SUPABASE_ANON_KEY',value:anon,type:'plain',target:['production','preview']}]);
 console.log('Proyecto independiente y variables públicas configurados.');
}
await mkdir(new URL('.vercel/',root),{recursive:true});await writeFile(new URL('.vercel/project.json',root),JSON.stringify({projectId:project.id,orgId:project.accountId,projectName:'diccio'}));
if(process.argv.includes('--domain')){
 const existing=await api('/v9/projects/'+project.id+'/domains');
 if(!existing.domains.some(d=>d.name==='diccio.latido.ch'))console.log(JSON.stringify(await api('/v10/projects/'+project.id+'/domains','POST',{name:'diccio.latido.ch'})));
 console.log(JSON.stringify(await api('/v6/domains/diccio.latido.ch/config?projectId='+project.id)));
}
if(process.argv.includes('--verify-domain'))console.log(JSON.stringify(await api('/v9/projects/'+project.id+'/domains/diccio.latido.ch/verify','POST',{})));
if(process.argv.includes('--prebuilt')){
 await mkdir(new URL('.vercel/output/static/',root),{recursive:true});await cp(new URL('dist/',root),new URL('.vercel/output/static/',root),{recursive:true});
 const config=JSON.parse(await readFile(new URL('vercel.json',root),'utf8'));
 const routes=config.headers.map(rule=>({src:rule.source,headers:Object.fromEntries(rule.headers.map(h=>[h.key,h.value])),continue:true}));
 routes.push({handle:'filesystem'},{src:'/(.*)',dest:'/index.html'});
 await writeFile(new URL('.vercel/output/config.json',root),JSON.stringify({version:3,routes}));console.log('Salida precompilada preparada, todavía sin publicar.');
}
if(process.argv.includes('--publish')){
 // Prebuilt CLI uploads are rooted at this standalone app. Restore the Git
 // monorepo root setting immediately after this upload, even on failure.
 await api('/v9/projects/'+project.id,'PATCH',{rootDirectory:null});
 try{console.log(execFileSync(process.env.ComSpec||'C:/Windows/System32/cmd.exe',['/d','/s','/c','npx --yes vercel@latest deploy --prebuilt --prod --yes'],{cwd:fileURLToPath(root),encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:180000}));}
 finally{await api('/v9/projects/'+project.id,'PATCH',{rootDirectory:'apps/diccio'});}
}
console.log(JSON.stringify({name:project.name,id:project.id,rootDirectory:project.rootDirectory}));
