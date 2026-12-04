import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
const sprite=await readFile('public/suizamente-assets/iconos/iconos.svg','utf8'),old=execFileSync('git',['show','83767fc:apps/suizamente/public/suizamente-assets/iconos/iconos.svg'],{encoding:'utf8'}),parse=s=>new Map([...s.replaceAll('\r\n','\n').matchAll(/<symbol\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/g)].map(m=>[m[1],m[2]])),current=parse(sprite),before=parse(old),coin=/<circle\b[^>]*cx="42"[^>]*cy="43"[^>]*>/g,strip=s=>s.replace(coin,'')
assert.equal(current.size,before.size)
for(const [id,body]of before)assert.equal(id.startsWith('sz-sello-papeles')?strip(current.get(id)):current.get(id),id.startsWith('sz-sello-papeles')?strip(body):body,'Only paper coin changes: '+id)
for(const gray of [false,true]){const name='sello-papeles'+(gray?'-gris':''),circles=current.get('sz-'+name).match(coin);assert.equal(circles.length,2);assert.match(circles[0],gray?/fill="#C3CAD3" stroke="#E4E8EF"/:/fill="#FFFFFF" stroke="#03AA98"/);assert.match(circles[1],gray?/stroke="#E4E8EF"/:/stroke="#03AA98"/);const file=await readFile('public/suizamente-assets/iconos/'+name+'.svg','utf8');assert.deepEqual(file.match(coin),circles)}
const config=JSON.parse(await readFile('server/suizamente/data/juego.json','utf8'));assert.equal(config.experiencia.cofreEnInicio,true);assert.deepEqual(config.negocios.llamadaInicio,{activo:true,ocultarDias:30});console.log('PASS: white/gray paper coin, all other symbols unchanged and both Home switches active')
