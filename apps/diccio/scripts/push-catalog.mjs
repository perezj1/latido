import {build} from 'esbuild';
import {readFile,appendFile} from 'node:fs/promises';
const out='infra/supabase/functions/diccio-push/catalog.js';
await build({stdin:{contents:"export {dueAlerts} from './src/daily-alerts.js'; export {notificationIcon} from './src/notifications.js'",resolveDir:process.cwd()},format:'esm',bundle:true,outfile:out});
const {palabras}=JSON.parse(await readFile('src/data/palabras.json','utf8'));
const words=palabras.map(p=>({id:p.id,w:p.palabra,cat:p.tema,grammar:p.gramatica,swiss:!!p.enAlemania,niv:p.nivel,tipo:p.tipo,es:p.es}));
await appendFile(out,'export const words='+JSON.stringify(words)+';\n');
