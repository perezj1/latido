// Private word bank, adapted only from editorial source files. Never run in the browser.
;(async()=>{
 const fs=await import('node:fs/promises'),path=await import('node:path'),crypto=await import('node:crypto'),root=path.resolve(path.dirname(process.argv[1]),'..')
 const config=JSON.parse(await fs.readFile(path.join(root,'server/suizamente/data/juego.json'),'utf8')).mejoras.wortli,words=[],seen=new Set(),errors=[]
 for(const [file,idioma]of [['vocabulario.txt','suizo-aleman'],['wortli-aleman.txt','aleman']]){
  const source=await fs.readFile(path.join(root,'fuentes',file),'utf8')
  for(const [n,line]of source.split(/\r?\n/).entries()){
   if(!line.trim()||line.trim().startsWith('#'))continue
   const c=line.split('|').map(s=>s.trim().normalize('NFC'))
   if(idioma==='suizo-aleman'&&c[0]!=='DE')continue
   try{
    if(c.length!==5||c[0]!=='DE')throw Error('Se necesitan 5 campos con idioma DE')
    const [,palabra,significado,emoji,dato]=c
    if(/\s/.test(palabra)&&idioma==='suizo-aleman')continue
    const letters=[...palabra];if(letters.length<config.letrasMin||letters.length>config.letrasMax){if(idioma==='suizo-aleman')continue;throw Error('Longitud fuera de los límites')}
    if(!/^[\p{L}]+$/u.test(palabra))throw Error('Solo una palabra, sin espacios ni signos')
    for(const [value,max]of [[palabra,config.letrasMax],[significado,180],[emoji,24],[dato,500]])if(!value||value.length>max||/[<>\x00-\x1f\x7f]/.test(value))throw Error('Campo vacío, demasiado largo o no permitido')
    const normalized=palabra.toLocaleUpperCase('de-CH');if([...normalized].length!==letters.length)throw Error('La palabra debe mantener sus letras al convertir a mayúsculas')
    if(!/^[A-ZÄÖÜ]+$/.test(normalized))throw Error('La palabra usa letras fuera del teclado suizo')
    if(seen.has(normalized))throw Error('Palabra repetida: '+palabra);seen.add(normalized)
    words.push({id:'wortli_'+crypto.createHash('sha256').update(normalized).digest('hex').slice(0,16),idioma,palabra,significado,emoji,dato})
   }catch(e){errors.push(file+':'+(n+1)+': '+e.message)}
  }
 }
 if(!words.length)errors.push('No hay palabras válidas')
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1;return}
 if(process.argv.includes('--escribir'))for(const dest of ['data/wortli.json','server/suizamente/data/wortli.json'])await fs.writeFile(path.join(root,dest),JSON.stringify({palabras:words},null,2)+'\n')
 console.log('Wörtli: '+words.length+' palabras validadas; '+words.filter(w=>w.idioma==='aleman').length+' de alemán estándar'+(process.argv.includes('--escribir')?' · escrito':' · sin escribir'))
})().catch(e=>{console.error(e.message);process.exitCode=1})
