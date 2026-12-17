export function chooseGermanVoice(voices){
 const rank=voice=>/^de[-_]CH/i.test(voice.lang)?0:/^de[-_]DE/i.test(voice.lang)?1:2;
 return voices.filter(v=>/^de(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>rank(a)-rank(b)||Number(!!b.default)-Number(!!a.default))[0]||null;
}
export function createPronunciation({getPreferences=()=>({}),onStatus=()=>{},onStarted=()=>{},synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance}={}){
 let active=null,generation=0;
 const voices=()=>{try{return synth?.getVoices()||[]}catch{return[]}};
 const supported=()=>!!(synth&&Utterance&&chooseGermanVoice(voices()));
 function cancel(){generation++;active?.();active=null;try{synth?.cancel()}catch{}}
 async function speak(text){
  cancel();const token=generation;
  let voice=chooseGermanVoice(voices());
  // Some browsers populate their voice list after the initial page load.
  if(!voice&&synth?.addEventListener&&Utterance){
   await new Promise(resolve=>{const done=()=>{clearTimeout(timer);synth.removeEventListener('voiceschanged',done);resolve()};const timer=setTimeout(done,1200);synth.addEventListener('voiceschanged',done,{once:true})});
   voice=chooseGermanVoice(voices());
  }
  if(token!==generation)return false;
  if(!voice||!synth||!Utterance){onStatus('No hay una voz en alemán disponible. Añade una voz alemana en los ajustes de voz del dispositivo.');return false}
  return new Promise(resolve=>{
   let done=false;const utterance=new Utterance(text);
   const finish=ok=>{if(done)return;done=true;active=null;if(!ok&&token===generation)onStatus('No se pudo reproducir la pronunciación. Vuelve a intentarlo.');resolve(ok)};
   active=()=>finish(false);utterance.lang=voice.lang;utterance.voice=voice;utterance.rate=getPreferences().vel||.9;
   utterance.onend=()=>finish(true);utterance.onerror=()=>finish(false);
   try{onStarted(text,voice);synth.speak(utterance)}catch{finish(false)}
  });
 }
 return{supported,speak,cancel};
}
