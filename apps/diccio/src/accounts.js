import { createClient } from '@supabase/supabase-js';
const encode=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function createAccounts({onSession,onStatus,onSignedOut=()=>{}}){
  const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
  const client=url&&key?createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce',storageKey:'diccio:auth'}}):null;
  let session=null,loggingOut=false;
  client?.auth.onAuthStateChange((_event,value)=>{const previous=session;session=value;if(previous&&!value&&!loggingOut)queueMicrotask(onSignedOut)});
  async function request(body,authenticated=false){
    if(!client)throw new Error('El acceso no está disponible ahora. Vuelve a intentarlo en unos minutos.');
    if(!import.meta.env.DEV&&!['diccio.latido.ch','localhost','127.0.0.1'].includes(location.hostname))throw new Error('Abre diccio.latido.ch para entrar o crear tu cuenta.');
    let response;try{response=await fetch(url+'/functions/v1/diccio-auth',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,...(authenticated&&session?{Authorization:'Bearer '+session.access_token}:{})},body:JSON.stringify(body)})}catch{throw new Error('No se ha podido conectar con tu cuenta. Tu progreso sigue en este dispositivo. Vuelve a intentarlo.');}
    const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se ha podido conectar. Vuelve a intentarlo.');return data;
  }
  async function accept(value){const result=await client.auth.setSession(value);if(result.error)throw new Error('No se pudo guardar la sesión. Inténtalo de nuevo.');session=result.data.session;await onSession(session,client);return session;}
  return {
    get session(){return session},get client(){return client},request,
    async initialize(){
      if(!client)return;
      const params=new URLSearchParams(location.hash.slice(1)),code=new URLSearchParams(location.search).get('code'),token=params.get('token_hash'),type=params.get('token_type')||'magiclink';
      if(code||token){history.replaceState(null,'',location.pathname);try{
        if(code){const verifier=sessionStorage.getItem('diccio:pkce');if(!verifier){const link=sessionStorage.getItem('diccio:link');if(!link)throw new Error('Vuelve a iniciar el acceso con Google desde este dispositivo.');const result=await client.auth.exchangeCodeForSession(code);if(result.error)throw new Error('No se pudo conectar Google. Vuelve a intentarlo.');sessionStorage.removeItem('diccio:link');await accept(result.data.session)}else{const data=await request({action:'google_finish',code,verifier});sessionStorage.removeItem('diccio:pkce');await accept(data.session)}}
        else {const data=await request({action:'verify',token_hash:token,token_type:type});await accept(data.session)}
        return type==='recovery'?'recovery':'signed-in';
      }catch(error){onStatus(error.message);return 'error'}}
      let cached=null;if(navigator.onLine===false)try{cached=JSON.parse(localStorage.getItem('diccio:auth')||'null')}catch{}
      const value=cached?{data:{session:cached}}:await client.auth.getSession();session=value.data?.session||null;
      if(session){const valid=navigator.onLine===false?{data:{user:session.user},error:null}:await client.auth.getUser();const rejected=[401,403].includes(valid.error?.status)||(valid.data?.user?.app_metadata?.diccio_only&&!valid.data.user.app_metadata.diccio_email_verified);if(rejected){await client.auth.signOut({scope:'local'});session=null}else{if(valid.data?.user)session.user=valid.data.user;await onSession(session,client)}}
    },
    async email({email,password,creating,terms}){
      if(creating&&(password.length<8||!terms))throw new Error('Usa al menos 8 caracteres y acepta las condiciones.');
      if(creating)return request({action:'signup',email,password,terms:true});
      const data=await request({action:'login',email,password,method:'email'});return accept(data.session);
    },
    async google(){
      const verifier=encode(crypto.getRandomValues(new Uint8Array(32))),challenge=encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
      const data=await request({action:'google_start',challenge,return_to:'/descubre'});const target=new URL(data.url);
      if(target.origin!==new URL(url).origin||target.pathname!=='/auth/v1/authorize')throw new Error('No se pudo abrir Google.');
      sessionStorage.setItem('diccio:pkce',verifier);location.assign(target.href);
    },
    async recover(email){return request({action:'recovery',email})},
    async resend(email){return request({action:'resend',email})},
    async password(password){if(password.length<8)throw new Error('Usa 8 caracteres como mínimo.');const r=await client.auth.updateUser({password});if(r.error)throw new Error('No se pudo guardar la contraseña. Vuelve a intentarlo.')},
    async logout(){loggingOut=true;try{const r=await client.auth.signOut({scope:'local'});if(r.error)throw new Error('No se pudo cerrar sesión. Inténtalo de nuevo.');session=null;}finally{loggingOut=false}},
    async link(provider){if(provider!=='google')throw new Error('Añade tu contraseña desde Recuperar contraseña.');sessionStorage.setItem('diccio:link','google');const r=await client.auth.linkIdentity({provider,options:{redirectTo:location.origin+'/auth/callback'}});if(r.error){sessionStorage.removeItem('diccio:link');throw new Error('No se pudo conectar Google. Vuelve a intentarlo.')}},
    async unlink(provider){const identities=(await client.auth.getUserIdentities()).data?.identities||[];if(identities.length<2)throw new Error('Conserva al menos una forma de entrar.');const identity=identities.find(i=>i.provider===provider);if(!identity)throw new Error('Esta forma de entrar no está conectada.');const r=await client.auth.unlinkIdentity(identity);if(r.error)throw new Error('No se pudo desconectar. Vuelve a intentarlo.');session=(await client.auth.getSession()).data.session;await onSession(session,client)},
  };
}
