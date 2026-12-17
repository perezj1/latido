import { createDiscoverBack } from './discover-back.js';
import { esc, lema, renderLema, renderTitle, noun as esSust, spoken as completa, titleSize, toggleExample } from './lema.js';
import { chooseNotification, formatTime, notificationSettings, notificationTimes } from './notifications.js';
import { comparison, correctCount, obtenerReparto, recordCorrect } from './comparison.js';
import { topo } from './topography.js';
import { invite, shareMessage, whatsappUrl, emailUrl } from './share.js';
import { LEVELS, LEVEL_NAMES, LEVEL_DESCRIPTIONS, learningLevel, levelPool } from './levels.js';
import { syncStatusBar } from './viewport.js';
import { createPronunciation } from './pronunciation.js';
import { canonicalPath, sectionPath, sectionForPath } from './navigation.js';
import { backgrounds as FONDOS } from './backgrounds.js';
import { contentAvailable } from './features.js';
import { topicSelection, toggleAllTopics } from './topic-selection.js';
import WORDS from './data/palabras.json';
import TOPICS from './data/temas.json';
import GAME from './data/juego.json';
import { nextQuestion, gameFinished, levelFromAnswers, buildLevelTest } from './game-rules.js';
import { createPersistence } from './progress.js';
import { createAccounts } from './accounts.js';
import { registerInstallation, installationState, subscribeInstallation, installationPlatform } from './install.js';
const persistence=createPersistence();
import { playerInitial, playerSide } from './route-player.js';

const CORAZON='data:image/webp;base64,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';
let nLogo=0;const SIMBOLO=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" class="dc-sim"><path d="M38.49 32.21Q42.70 32.21 46.02 33.97Q49.33 35.72 51.20 38.76V18.79H66.57V76.52H51.20V70.43Q49.41 73.47 46.13 75.27Q42.86 77.06 38.41 77.06Q33.19 77.06 28.94 74.33Q24.68 71.60 22.23 66.49Q19.77 61.38 19.77 54.60Q19.77 47.81 22.23 42.74Q24.68 37.67 28.97 34.94Q33.26 32.21 38.49 32.21Z M43.33 45.55Q39.89 45.55 37.63 47.93Q35.37 50.31 35.37 54.60Q35.37 58.81 37.63 61.27Q39.89 63.72 43.33 63.72Q46.68 63.72 48.98 61.30Q51.28 58.89 51.28 54.60Q51.28 50.39 48.98 47.97Q46.68 45.55 43.33 45.55Z" fill="#4A76EF"/><defs><clipPath id="dc-app-c7"><rect x="72.03" y="18.80" width="8.19" height="62.40" rx="2.73"/></clipPath></defs><g clip-path="url(#dc-app-c7)"><rect x="71.03" y="18.80" width="10.19" height="10.80" fill="#FA2F35"/><rect x="71.03" y="29.20" width="10.19" height="10.80" fill="#F9A719"/><rect x="71.03" y="39.60" width="10.19" height="10.80" fill="#03AA98"/><rect x="71.03" y="50.00" width="10.19" height="10.80" fill="#24E2C9"/><rect x="71.03" y="60.40" width="10.19" height="10.80" fill="#24BFE2"/><rect x="71.03" y="70.80" width="10.19" height="10.80" fill="#4A76EF"/></g></svg>`.replace(/dc-app/g,'dc-app'+(++nLogo));const PALABRA=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 12 217 60" aria-hidden="true" class="dc-pal"><path d="M17.42 28.51Q20.98 28.51 23.79 29.99Q26.59 31.48 28.18 34.05V17.15H41.18V66.0H28.18V60.85Q26.66 63.42 23.89 64.94Q21.12 66.46 17.35 66.46Q12.93 66.46 9.33 64.15Q5.74 61.84 3.66 57.51Q1.58 53.19 1.58 47.45Q1.58 41.71 3.66 37.42Q5.74 33.13 9.37 30.82Q13.00 28.51 17.42 28.51Z M21.51 39.79Q18.61 39.79 16.69 41.81Q14.78 43.82 14.78 47.45Q14.78 51.01 16.69 53.09Q18.61 55.17 21.51 55.17Q24.35 55.17 26.30 53.13Q28.24 51.08 28.24 47.45Q28.24 43.89 26.30 41.84Q24.35 39.79 21.51 39.79Z" fill="#4A76EF"/><path d="M60.72 28.97V66.0H47.78V28.97Z" fill="currentColor"/><path d="M46.72 18.94Q46.72 16.03 48.80 14.12Q50.88 12.21 54.31 12.21Q57.68 12.21 59.76 14.12Q61.84 16.03 61.84 18.94Q61.84 21.78 59.76 23.66Q57.68 25.54 54.31 25.54Q50.88 25.54 48.80 23.66Q46.72 21.78 46.72 18.94Z" fill="currentColor"/><path d="M83.95 28.51Q91.01 28.51 95.83 32.37Q100.65 36.23 102.03 43.16H88.30Q87.12 39.53 83.68 39.53Q81.24 39.53 79.82 41.54Q78.40 43.56 78.40 47.45Q78.40 51.34 79.82 53.39Q81.24 55.44 83.68 55.44Q87.18 55.44 88.30 51.81H102.03Q100.65 58.67 95.83 62.56Q91.01 66.46 83.95 66.46Q78.47 66.46 74.21 64.15Q69.96 61.84 67.58 57.55Q65.20 53.26 65.20 47.45Q65.20 41.71 67.58 37.42Q69.96 33.13 74.21 30.82Q78.47 28.51 83.95 28.51Z" fill="currentColor"/><path d="M123.22 28.51Q130.28 28.51 135.10 32.37Q139.92 36.23 141.30 43.16H127.57Q126.39 39.53 122.95 39.53Q120.51 39.53 119.09 41.54Q117.67 43.56 117.67 47.45Q117.67 51.34 119.09 53.39Q120.51 55.44 122.95 55.44Q126.45 55.44 127.57 51.81H141.30Q139.92 58.67 135.10 62.56Q130.28 66.46 123.22 66.46Q117.74 66.46 113.48 64.15Q109.23 61.84 106.85 57.55Q104.47 53.26 104.47 47.45Q104.47 41.71 106.85 37.42Q109.23 33.13 113.48 30.82Q117.74 28.51 123.22 28.51Z" fill="currentColor"/><path d="M158.79 28.97V66.0H145.86V28.97Z" fill="currentColor"/><path d="M144.80 18.94Q144.80 16.03 146.88 14.12Q148.96 12.21 152.39 12.21Q155.76 12.21 157.83 14.12Q159.91 16.03 159.91 18.94Q159.91 21.78 157.83 23.66Q155.76 25.54 152.39 25.54Q148.96 25.54 146.88 23.66Q144.80 21.78 144.80 18.94Z" fill="currentColor"/><path d="M163.28 47.45Q163.28 41.71 165.82 37.42Q168.36 33.13 172.75 30.82Q177.14 28.51 182.68 28.51Q188.23 28.51 192.62 30.82Q197.01 33.13 199.55 37.42Q202.09 41.71 202.09 47.45Q202.09 53.19 199.55 57.51Q197.01 61.84 192.58 64.15Q188.16 66.46 182.62 66.46Q177.07 66.46 172.68 64.15Q168.3 61.84 165.79 57.55Q163.28 53.26 163.28 47.45Z M188.95 47.45Q188.95 43.69 187.14 41.71Q185.32 39.73 182.68 39.73Q180.04 39.73 178.26 41.71Q176.48 43.69 176.48 47.45Q176.48 51.28 178.20 53.26Q179.91 55.24 182.62 55.24Q185.32 55.24 187.14 53.22Q188.95 51.21 188.95 47.45Z" fill="currentColor"/><defs><clipPath id="dc-pal-c8"><rect x="206.84" y="17.16" width="6.93" height="52.80" rx="2.31"/></clipPath></defs><g clip-path="url(#dc-pal-c8)"><rect x="205.84" y="17.16" width="8.93" height="9.20" fill="#FA2F35"/><rect x="205.84" y="25.96" width="8.93" height="9.20" fill="#F9A719"/><rect x="205.84" y="34.76" width="8.93" height="9.20" fill="#03AA98"/><rect x="205.84" y="43.56" width="8.93" height="9.20" fill="#24E2C9"/><rect x="205.84" y="52.36" width="8.93" height="9.20" fill="#24BFE2"/><rect x="205.84" y="61.16" width="8.93" height="9.20" fill="#4A76EF"/></g></svg>`;const CARGA=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 12 216 60" aria-hidden="true" class="dc-carga" data-x="0.00,48.05,67.58,106.85,146.12,165.66,206.84"><g class="l"><path d="M17.42 28.51Q20.98 28.51 23.79 29.99Q26.59 31.48 28.18 34.05V17.15H41.18V66.0H28.18V60.85Q26.66 63.42 23.89 64.94Q21.12 66.46 17.35 66.46Q12.93 66.46 9.33 64.15Q5.74 61.84 3.66 57.51Q1.58 53.19 1.58 47.45Q1.58 41.71 3.66 37.42Q5.74 33.13 9.37 30.82Q13.00 28.51 17.42 28.51Z M21.51 39.79Q18.61 39.79 16.69 41.81Q14.78 43.82 14.78 47.45Q14.78 51.01 16.69 53.09Q18.61 55.17 21.51 55.17Q24.35 55.17 26.30 53.13Q28.24 51.08 28.24 47.45Q28.24 43.89 26.30 41.84Q24.35 39.79 21.51 39.79Z" fill="#4A76EF"/></g><g class="l"><path d="M46.72 18.94Q46.72 16.03 48.80 14.12Q50.88 12.21 54.31 12.21Q57.68 12.21 59.76 14.12Q61.84 16.03 61.84 18.94Q61.84 21.78 59.76 23.66Q57.68 25.54 54.31 25.54Q50.88 25.54 48.80 23.66Q46.72 21.78 46.72 18.94Z M60.72 28.97V66.0H47.78V28.97Z" fill="currentColor"/></g><g class="l"><path d="M83.95 28.51Q91.01 28.51 95.83 32.37Q100.65 36.23 102.03 43.16H88.30Q87.12 39.53 83.68 39.53Q81.24 39.53 79.82 41.54Q78.40 43.56 78.40 47.45Q78.40 51.34 79.82 53.39Q81.24 55.44 83.68 55.44Q87.18 55.44 88.30 51.81H102.03Q100.65 58.67 95.83 62.56Q91.01 66.46 83.95 66.46Q78.47 66.46 74.21 64.15Q69.96 61.84 67.58 57.55Q65.20 53.26 65.20 47.45Q65.20 41.71 67.58 37.42Q69.96 33.13 74.21 30.82Q78.47 28.51 83.95 28.51Z" fill="currentColor"/></g><g class="l"><path d="M123.22 28.51Q130.28 28.51 135.10 32.37Q139.92 36.23 141.30 43.16H127.57Q126.39 39.53 122.95 39.53Q120.51 39.53 119.09 41.54Q117.67 43.56 117.67 47.45Q117.67 51.34 119.09 53.39Q120.51 55.44 122.95 55.44Q126.45 55.44 127.57 51.81H141.30Q139.92 58.67 135.10 62.56Q130.28 66.46 123.22 66.46Q117.74 66.46 113.48 64.15Q109.23 61.84 106.85 57.55Q104.47 53.26 104.47 47.45Q104.47 41.71 106.85 37.42Q109.23 33.13 113.48 30.82Q117.74 28.51 123.22 28.51Z" fill="currentColor"/></g><g class="l"><path d="M144.80 18.94Q144.80 16.03 146.88 14.12Q148.96 12.21 152.39 12.21Q155.76 12.21 157.83 14.12Q159.91 16.03 159.91 18.94Q159.91 21.78 157.83 23.66Q155.76 25.54 152.39 25.54Q148.96 25.54 146.88 23.66Q144.80 21.78 144.80 18.94Z M158.79 28.97V66.0H145.86V28.97Z" fill="currentColor"/></g><g class="l"><path d="M163.28 47.45Q163.28 41.71 165.82 37.42Q168.36 33.13 172.75 30.82Q177.14 28.51 182.68 28.51Q188.23 28.51 192.62 30.82Q197.01 33.13 199.55 37.42Q202.09 41.71 202.09 47.45Q202.09 53.19 199.55 57.51Q197.01 61.84 192.58 64.15Q188.16 66.46 182.62 66.46Q177.07 66.46 172.68 64.15Q168.3 61.84 165.79 57.55Q163.28 53.26 163.28 47.45Z M188.95 47.45Q188.95 43.69 187.14 41.71Q185.32 39.73 182.68 39.73Q180.04 39.73 178.26 41.71Q176.48 43.69 176.48 47.45Q176.48 51.28 178.20 53.26Q179.91 55.24 182.62 55.24Q185.32 55.24 187.14 53.22Q188.95 51.21 188.95 47.45Z" fill="currentColor"/></g><g class="cur"><defs><clipPath id="dc-carga-c9"><rect x="0.00" y="17.16" width="6.93" height="52.80" rx="2.31"/></clipPath></defs><g clip-path="url(#dc-carga-c9)"><rect x="-1.00" y="17.16" width="8.93" height="9.20" fill="#FA2F35"/><rect x="-1.00" y="25.96" width="8.93" height="9.20" fill="#F9A719"/><rect x="-1.00" y="34.76" width="8.93" height="9.20" fill="#03AA98"/><rect x="-1.00" y="43.56" width="8.93" height="9.20" fill="#24E2C9"/><rect x="-1.00" y="52.36" width="8.93" height="9.20" fill="#24BFE2"/><rect x="-1.00" y="61.16" width="8.93" height="9.20" fill="#4A76EF"/></g></g></svg>`;
// ===== Datos de Diccio =====
// Temas. libre:1 = se puede usar sin Plus. c = color de su ilustración.
const CATS=Object.fromEntries(TOPICS.temas.map(t=>[t.id,{t:t.titulo,d:t.descripcion,c:t.color,libre:t.gratis,v:t.id==='helvetismos'?(p=>p.alt?.startsWith('DE:')):LEVELS.includes(t.id)?(p=>p.niv===t.id):undefined}]));
const SECCIONES=TOPICS.secciones.map((s,i)=>({t:s.titulo,cats:s.temas,ancha:i===0,tres:[1,3,4].includes(i)}));
const TIPO={der:'masc.',die:'fem.',das:'neutro',v:'verbo',a:'adj.',e:'expresión',d:'adverbio'};

// tema|tipo|palabra|plural o pasado|pronunciación|significado|ejemplo (*palabra*)|traducción|nivel|nota|alternativa (DE: en Alemania · STD: alemán estándar)
const W=WORDS.palabras.map(p=>[p.tema,p.tipo,p.palabra,p.extra||'',p.ipa||'',p.es,p.ejemplo||'',p.ejemploEs||'',p.nivel,p.nota||'',p.enAlemania?'DE:'+p.enAlemania:p.estandar?'STD:'+p.estandar:''].join('|')).join('\n');

// Camino: un capítulo por tema, seis juegos cada uno (el último es el repaso).
const CAPITULOS=GAME.etapas.map(e=>({cat:e.tema,t:e.titulo,j:e.juegos}));

const MODOS=Object.fromEntries(GAME.juegos.map(g=>[g.id,{t:g.titulo,d:g.descripcion,il:({descubre:'tarjetas',repaso:'trofeo'}[g.id]||g.id),c:({significa:'sky',dice:'yel',articulo:'blu',hueco:'tur',escucha:'red',plural:'yel'}[g.id])}]));
const RETOS=Object.fromEntries(GAME.retos.map(r=>[r.id,{t:r.titulo,d:r.descripcion,il:r.id}]));

// ===== Iconos de línea (24×24) =====
const ICO={
 cartas:'<rect x="4" y="7" width="12" height="14" rx="2"/><path d="M8 3.5h10a2 2 0 0 1 2 2V17"/>',
 rejilla:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
 mapa:'<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/>',
 birrete:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
 persona:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
 lupa:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 atras:'<path d="M15 5l-7 7 7 7"/>',
 sig:'<path d="m9 5 7 7-7 7"/>',
 corazon:'<path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.6c0 6.2-8.5 11.1-8.5 11.1z"/>',
 marca:'<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/>',
 enlace:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
 chat:'<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/>',
 compartir:'<path d="M12 3.5v12M7.5 8 12 3.5 16.5 8M5 13v5.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V13"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.4"/>',
 alt:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/>',
 barras:'<path d="M6 20v-8M12 20V5M18 20v-5"/>',
 corona:'<path d="m3.5 8 4.5 4 4-6.5 4 6.5 4.5-4-2 11h-13z"/>',
 candado:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 comillas:'<path d="M10 11H6.5a1.5 1.5 0 0 1-1.5-1.5V8a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 10 8v3.5c0 2.6-1.4 4.6-4 5.5"/><path d="M19 11h-3.5a1.5 1.5 0 0 1-1.5-1.5V8a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 19 8v3.5c0 2.6-1.4 4.6-4 5.5"/>',
 reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
 llama:'<path d="M12 3c.8 3.6 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.6 1.6-3.8 2-6.3 1.6 1 2.6 2.2 3 3.8 1.2-2.2 1-5 .5-8z"/>',
 mas:'<path d="M12 5v14M5 12h14"/>',
 lapiz:'<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/>',
 papelera:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13.5h9L17.5 7"/>',
 arriba:'<path d="M12 19V6M6 11l6-6 6 6"/>',
 cruz:'<rect x="3" y="3" width="18" height="18" rx="4" fill="#FF3B43" stroke="none"/><path d="M10 6.5h4v3.5h3.5v4H14v3.5h-4V14H6.5v-4H10z" fill="#fff" stroke="none"/>',
 lista:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
 campana:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5h4"/>',
 bajar:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 ruta:'<circle cx="5.5" cy="18.5" r="2.2"/><path d="M7.7 18.5h7.8a3.1 3.1 0 0 0 0-6.2h-7a3.1 3.1 0 0 1 0-6.2H14"/><path d="M17.5 3v8"/><path d="M17.5 3.4h4l-1.3 1.8 1.3 1.8h-4"/>',
 chispa:'<path d="M11 3.5l2 5.6 5.6 2-5.6 2-2 5.6-2-5.6-5.6-2 5.6-2z"/><path d="M18.5 15.5v5M16 18h5"/>',
 mando:'<path d="M7.5 7.5h9a4.5 4.5 0 0 1 4.4 5.6l-.9 3.6a2.4 2.4 0 0 1-4.2.9L14.5 16h-5l-1.3 1.6a2.4 2.4 0 0 1-4.2-.9l-.9-3.6a4.5 4.5 0 0 1 4.4-5.6z"/><path d="M8.5 10.5v3.5M6.75 12.25h3.5M15.5 11.5h.01M17.5 13.5h.01"/>',
 mochila:'<path d="M9.5 5.2V4.4a2.5 2.5 0 0 1 5 0v.8"/><path d="M5 11.2a6.2 6.2 0 0 1 6.2-6.2h1.6a6.2 6.2 0 0 1 6.2 6.2V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M8.5 21v-4.3a1.7 1.7 0 0 1 1.7-1.7h3.6a1.7 1.7 0 0 1 1.7 1.7V21"/><path d="M9 10.8h6"/>',
 bolsillo:'<path d="M8.5 8.5V4.2a.8.8 0 0 1 .8-.8h5.4a.8.8 0 0 1 .8.8v4.3"/><path d="M4 8.5h16v4.6c0 4-3.6 6.7-8 7.5-4.4-.8-8-3.5-8-7.5z"/>',
 mas3:'<circle cx="5.5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
 abajo:'<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
 ajustes:'<path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
 play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
 correo:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
 ojo:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 ojoNo:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
 salir:'<path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 16l4-4-4-4M14 12H4.5"/>',
 escudo:'<path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
 dado:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',
};
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]||''}</svg>`;

// ===== Ilustraciones: línea de tinta + relleno desplazado (120×100) =====
const TINTA='#353B4A',PAPEL='#FAF7F2';
const COL={yel:'#FFC531',red:'#FF5A5F',blu:'#3D7BFF',sky:'#2CC4F4',tur:'#1ED8BE',tea:'#12A8A0',pap:PAPEL,ink:TINTA,crema:'#FFE6A6'};
// estilo «línea + color»: contorno gris oscuro, relleno plano y una sombra interior del mismo color abajo a la derecha
const tono=(h,k=.2)=>{if(!/^#[0-9a-f]{6}$/i.test(h))return h;const a=parseInt(h.slice(1),16),m=(x,y)=>Math.round(x*(1-k)+y*k);return'#'+[m(a>>16,0x2B),m(a>>8&255,0x31),m(a&255,0x40)].map(v=>v.toString(16).padStart(2,'0')).join('')};
let nClip=0;
const oo=(formas,sombra,d=5)=>formas.map(([s,f])=>{const r=f||PAPEL;if(r==='none')return`<g fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
 const id='il'+(++nClip),k=r===PAPEL||r==='#fff'||r==='#FFFFFF'?.1:.2;
 return`<clipPath id="${id}">${s}</clipPath><g clip-path="url(#${id})" stroke="none"><g fill="${tono(r,k)}">${s}</g><g fill="${r}" transform="translate(${(-.8*d).toFixed(1)} ${(-.55*d).toFixed(1)})">${s}</g></g><g fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${s}</g>`}).join('');
const o=(s,f,sombra,d)=>oo([[s,f]],sombra,d);
const ln=(d,w=2.6,c=TINTA)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tx=(x,y,t,s=14,c=TINTA,f='Poppins,sans-serif',w=700)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${f}" font-weight="${w}" font-size="${s}" fill="${c}">${t}</text>`;
const CRUZ=(cx,cy,k=1)=>`<path transform="translate(${cx} ${cy}) scale(${k})" d="M-3 -9h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#fff"/>`;
const CORA='M60 86S22 64 22 40a18 18 0 0 1 38-8 18 18 0 0 1 38 8c0 24-38 46-38 46z';
const chispas=(x,y)=>ln(`M${x} ${y-14}v-8M${x+12} ${y-8}l6-6M${x-12} ${y-8}l-6-6`);
const losa=(x,y,w,h,t,f,s,c=TINTA,fs=18)=>o(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>`,f,s)+tx(x+w/2,y+h/2+fs*.36,t,fs,c);

const IL={
 papeles:()=>o('<rect x="26" y="10" width="52" height="72" rx="5"/>',PAPEL,COL.sky)+ln('M36 26h32M36 36h32M36 46h22M36 66h14')+o('<circle cx="80" cy="68" r="16"/>',COL.red)+CRUZ(80,68,1.1),
 vivienda:()=>o('<rect x="76" y="20" width="10" height="20"/>')+oo([['<rect x="30" y="46" width="60" height="40"/>']],COL.blu)+o('<path d="M20 52 60 18l40 34z"/>',COL.red)+o('<rect x="52" y="62" width="16" height="24" rx="2"/>',COL.sky)+o('<rect x="35" y="56" width="11" height="11" rx="1.5"/>',COL.yel)+o('<rect x="74" y="56" width="11" height="11" rx="1.5"/>',COL.yel)+ln('M12 86h96'),
 trabajo:()=>ln('M48 30v-8a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v8',3)+o('<rect x="22" y="30" width="76" height="54" rx="8"/>',COL.blu,COL.yel)+ln('M22 52h76')+o('<rect x="53" y="46" width="14" height="12" rx="3"/>',COL.yel),
 salud:()=>ln('M46 26v-7h20v7',3)+o('<rect x="24" y="26" width="64" height="54" rx="9"/>',PAPEL,COL.red)+o('<path d="M51 37h10v10h10v10H61v10H51V57H41V47h10z"/>',COL.red)+o('<rect x="80" y="62" width="34" height="14" rx="7" transform="rotate(-35 97 69)"/>',COL.tur)+ln('M93 76l8-12'),
 compras:()=>o('<rect x="64" y="8" width="13" height="44" rx="6.5" transform="rotate(18 70 30)"/>','#E9B86E')+ln('M66 18l7 2M64 26l7 2M62 34l7 2',2)+o('<path d="M36 40c-6-12 2-22 12-24 2 10-4 20-12 24z"/>',COL.tur)+o('<path d="M24 40h72l-7 46H31z"/>',COL.yel,COL.red)+ln('M44 40v-6a16 16 0 0 1 32 0v6'),
 transporte:()=>ln('M30 94l12-18M90 94 78 76M36 88h48M40 82h40',2.6)+o('<rect x="30" y="10" width="60" height="66" rx="16"/>',COL.red,COL.blu)+o('<rect x="39" y="20" width="42" height="24" rx="6"/>',COL.sky)+ln('M30 54h60')+o('<circle cx="44" cy="64" r="5"/>',COL.yel)+o('<circle cx="76" cy="64" r="5"/>',COL.yel),
 familia:()=>ln('M48 24v-4a12 12 0 0 1 24 0v4',3)+o('<path d="M84 14l10 4-10 26-6-3z"/>',COL.yel)+o('<rect x="32" y="22" width="56" height="64" rx="16"/>',COL.tur,COL.yel)+o('<rect x="42" y="56" width="36" height="22" rx="6"/>')+ln('M42 64h36'),
 basicos:()=>o('<path d="M16 14h52a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H38L26 60V50H16a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z"/>',PAPEL,COL.sky)+tx(42,38,'Hallo',15)+o('<path d="M56 50h48a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-4v10L88 82H56a8 8 0 0 1-8-8V58a8 8 0 0 1 8-8z"/>',COL.yel)+tx(80,71,'Hola',15),
 comida:()=>oo([['<path d="M18 58 78 30l24 20z"/>','#FFE08A'],['<path d="M18 58l84-8v32l-84 6z"/>',COL.yel]],COL.red)+o('<ellipse cx="42" cy="72" rx="6" ry="5"/>','#E3A400')+o('<ellipse cx="74" cy="66" rx="4.5" ry="4"/>','#E3A400')+o('<ellipse cx="88" cy="74" rx="3.5" ry="3"/>','#E3A400')+o('<ellipse cx="64" cy="44" rx="5" ry="2.6"/>','#E3A400'),
 expresiones:()=>o('<ellipse cx="44" cy="40" rx="30" ry="24"/>',COL.red,COL.yel)+ln('M30 60l-8 14 18-8',2.6)+tx(44,50,'!',30,TINTA,'Poppins,sans-serif')+o('<path d="M70 44h36a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-6v10l-12-10H70a8 8 0 0 1-8-8V52a8 8 0 0 1 8-8z"/>',COL.sky)+tx(88,72,'?',26,TINTA,'Poppins,sans-serif'),
 emociones:()=>o('<circle cx="56" cy="52" r="32"/>',COL.yel,COL.red)+ln('M44 46v4M68 46v4',4)+ln('M42 60q14 14 28 0',3)+o('<path d="M98 30s-12-7-12-15a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 15-12 15z"/>',COL.red),
 tiempo:()=>o('<circle cx="78" cy="34" r="16"/>',COL.yel)+ln('M78 8v5M100 18l-4 4M106 36h-5M56 18l4 4')+o('<path d="M28 72h56a12 12 0 0 0 0-24 18 18 0 0 0-34-6 14 14 0 0 0-22 16 7 7 0 0 0 0 14z"/>',PAPEL,COL.sky)+ln('M38 82l-3 8M56 82l-3 8M74 82l-3 8',3,'#2C7BE5'),
 ocio:()=>o('<circle cx="90" cy="26" r="11"/>',COL.yel)+o('<path d="M48 84 78 40l32 44z"/>',COL.sky)+o('<path d="M8 84 44 26l38 58z"/>',PAPEL,COL.blu)+ln('M34 42l4 4 5-5 5 5 6-4')+ln('M44 26V12',2.6)+o('<path d="M44 12h12l-3 4 3 4H44z"/>',COL.red)+ln('M10 92h30M50 92h24M84 92h24',2.6,'#2C7BE5'),
 suizo:()=>o('<path d="M18 12h46a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H38L24 80V66h-6a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z"/>',COL.red,COL.yel)+CRUZ(41,39,1.6)+o('<rect x="58" y="56" width="56" height="28" rx="14"/>',PAPEL,COL.sky)+tx(86,75,'Grüezi',13),
 helvetismos:()=>o('<circle cx="34" cy="68" r="16"/>','none')+o('<circle cx="88" cy="68" r="16"/>','none')+ln('M34 68 48 44h28l12 24M48 44l14 24M76 44 62 68H34M44 38h10M76 44l-3-10h9',3)+o('<rect x="14" y="8" width="48" height="24" rx="12"/>',COL.yel,COL.red)+tx(38,25,'Velo',14)+`<g transform="translate(92 22)"><rect x="-11" y="-11" width="22" height="22" rx="5" fill="#FF3B43" stroke="${TINTA}" stroke-width="2.4"/>${CRUZ(0,0,.75)}</g>`,
 verbos:()=>losa(22,14,72,68,'Verb',PAPEL,COL.red,TINTA,26),
 sustantivos:()=>`<g transform="rotate(-8 40 30)">${losa(12,14,50,28,'der',COL.blu,null,'#fff',17)}</g><g transform="rotate(6 80 46)">${losa(58,32,50,28,'die',COL.red,null,'#fff',17)}</g><g transform="rotate(-3 50 72)">${losa(26,60,50,28,'das',COL.tur,null,TINTA,17)}</g>`,
 articulo:()=>IL.sustantivos(),
 adjetivos:()=>losa(22,18,70,64,'Adj',PAPEL,COL.tur,TINTA,28)+chispas(100,30),
 nivel:(t,c)=>losa(20,18,76,64,t,PAPEL,c,TINTA,32)+o('<rect x="84" y="66" width="8" height="12"/>',c)+o('<rect x="94" y="58" width="8" height="20"/>',c)+o('<rect x="104" y="48" width="8" height="30"/>',c),
 A1:()=>IL.nivel('A1',COL.tur),A2:()=>IL.nivel('A2',COL.sky),B1:()=>IL.nivel('B1',COL.blu),B2:()=>IL.nivel('B2',COL.yel),C1:()=>IL.nivel('C1',COL.red),C2:()=>IL.nivel('C2',COL.tur),
 tarjetas:()=>`<g transform="rotate(-12 50 54)">${o('<rect x="20" y="20" width="56" height="70" rx="8"/>',COL.sky)}</g><g transform="rotate(8 66 50)">${o('<rect x="40" y="12" width="56" height="70" rx="8"/>',PAPEL,COL.yel)}${tx(68,44,'Wort',15,TINTA,'Poppins,sans-serif',600)}${ln('M52 58h32M56 66h24')}</g>`,
 historial:()=>o('<circle cx="58" cy="50" r="32"/>',PAPEL,COL.yel)+ln('M58 32v18l12 8',3.4)+ln('M58 22v3M58 75v3M30 50h3M83 50h3'),
 reloj:()=>o('<rect x="52" y="8" width="16" height="10" rx="3"/>',COL.red)+ln('M84 24l6-6',3)+o('<circle cx="60" cy="56" r="32"/>',PAPEL,COL.red)+ln('M60 56 74 38',3.4)+ln('M60 30v4M86 56h-4M60 82v-4M34 56h4'),
 racha:()=>o('<path d="M60 10c6 16 28 24 28 48a28 28 0 0 1-56 0c0-14 8-19 10-31 6 6 9 12 9 19 7-10 9-22 9-36z"/>',COL.red,COL.yel)+o('<path d="M60 56c4 6 12 10 12 18a12 12 0 0 1-24 0c0-6 6-10 12-18z"/>',COL.yel),
 cero:()=>o(`<path d="${CORA}"/>`,COL.red,COL.yel)+tx(60,62,'0',26,'#fff','Poppins,sans-serif'),
 mezcla:()=>`<g transform="rotate(-16 40 56)">${losa(16,26,40,52,'A',COL.yel,null,TINTA,22)}</g><g transform="rotate(14 82 56)">${losa(64,26,40,52,'ß',COL.sky,null,TINTA,22)}</g>${losa(40,18,40,54,'ä',PAPEL,COL.red,TINTA,24)}`,
 significa:()=>o('<rect x="16" y="20" width="64" height="62" rx="9"/>',PAPEL,COL.sky)+tx(48,50,'Wort',16,TINTA,'Poppins,sans-serif',600)+ln('M30 64h36')+o('<circle cx="88" cy="30" r="18"/>',COL.yel)+tx(88,39,'?',24,TINTA,'Poppins,sans-serif'),
 dice:()=>o('<rect x="8" y="20" width="44" height="30" rx="15"/>',PAPEL,COL.yel)+tx(30,40,'Hola',13)+ln('M56 50q8 14 20 8M70 52l6 6-8 3',2.6)+o('<rect x="66" y="56" width="46" height="30" rx="15"/>',COL.yel,COL.red)+tx(89,76,'Hallo',13),
 hueco:()=>losa(6,34,34,34,'G',PAPEL,COL.sky,TINTA,20)+losa(44,34,34,34,'_',COL.yel,COL.red,TINTA,22)+losa(82,34,34,34,'ld',PAPEL,COL.tur,TINTA,18),
 escucha:()=>o('<path d="M18 40h16l22-16v52L34 60H18z"/>',PAPEL,COL.sky)+ln('M68 38a16 16 0 0 1 0 24M80 28a30 30 0 0 1 0 44M92 20a42 42 0 0 1 0 60',3.4),
 plural:()=>losa(8,28,38,46,'1',PAPEL,COL.yel,TINTA,24)+ln('M54 51h14M62 44l7 7-7 7',3)+`<g transform="rotate(10 96 50)">${losa(78,22,34,42,'',COL.sky)}</g>`+losa(74,32,36,46,'2+',PAPEL,COL.red,TINTA,20),
 test:()=>o('<rect x="20" y="62" width="22" height="22"/>',PAPEL,COL.red)+o('<rect x="42" y="46" width="22" height="38"/>',COL.sky,COL.red)+o('<rect x="64" y="30" width="22" height="54"/>',PAPEL,COL.red)+o('<rect x="80" y="6" width="28" height="24" rx="6"/>',COL.yel)+tx(94,25,'?',18,TINTA,'Poppins,sans-serif'),
 trofeo:()=>ln('M38 30c-14 0-14 20 4 20M82 30c14 0 14 20-4 20',3)+o('<path d="M38 14h44v22a22 22 0 0 1-44 0z"/>',COL.yel,COL.red)+o('<rect x="54" y="58" width="12" height="12"/>',COL.yel)+o('<rect x="40" y="70" width="40" height="14" rx="3"/>',PAPEL,COL.red)+chispas(60,10),
 plus:()=>o(`<path d="${CORA}"/>`,COL.red,COL.yel)+o('<path d="M44 22 50 8l10 8 10-8 6 14z"/>',COL.yel)+chispas(100,38),
 favoritos:()=>o(`<path d="${CORA}" transform="translate(6 4) scale(.9)"/>`,COL.red),
 listas:()=>o('<rect x="30" y="12" width="56" height="74" rx="6"/>',COL.blu,COL.yel)+o('<rect x="40" y="22" width="36" height="18" rx="3"/>')+ln('M40 52h36M40 62h28')+o('<path d="M74 4h12v24l-6-5-6 5z"/>',COL.red),
 propias:()=>ln('M14 78c10-12 20 6 30-4s18 4 28-2',3)+o('<path d="M58 62 92 14l12 9-34 48-15 6z"/>',COL.yel,COL.red)+ln('M86 22l12 9'),
 fondos:()=>o('<rect x="34" y="6" width="52" height="88" rx="10"/>','#1F3A6B',COL.sky)+'<path d="M36 72 52 48l10 12 8-10 14 22v12H36z" fill="#F4EFE6"/>'+'<circle cx="72" cy="28" r="6" fill="#FFC531"/>'+ln('M52 14h16'),
 recordatorios:()=>o('<path d="M30 70V48a30 30 0 0 1 60 0v22l8 8H22z"/>',COL.yel,COL.red)+o('<circle cx="60" cy="86" r="7"/>')+ln('M60 14v4')+chispas(100,36),
 estilos:()=>`<g transform="rotate(-12 34 54)">${losa(12,24,40,56,'Aa',COL.sky,null,TINTA,18)}</g><g transform="rotate(10 88 54)">${o('<rect x="68" y="24" width="40" height="56" rx="9"/>',COL.yel)}${tx(88,58,'Aa',20,TINTA,'Caveat,cursive')}</g>${losa(38,16,44,62,'Aa',PAPEL,COL.red,TINTA,20)}`,
 instalar:()=>o('<rect x="34" y="6" width="52" height="88" rx="10"/>',PAPEL,COL.blu)+ln('M60 28v30M48 46l12 12 12-12',3.4)+ln('M46 72h28')+ln('M54 14h12'),
 temasSigues:()=>`<g transform="rotate(-6 50 30)">${o('<rect x="10" y="16" width="70" height="26" rx="13"/>',COL.sky)}${tx(45,34,'Arbeit',13)}</g>`+o('<rect x="40" y="44" width="72" height="26" rx="13"/>',COL.yel,COL.red)+tx(76,62,'Wohnung',13)+`<g transform="rotate(5 46 86)">${o('<rect x="12" y="74" width="62" height="24" rx="12"/>',COL.tur)}${tx(43,91,'Velo',13)}</g>`,
 burbujas:()=>IL.basicos(),
 pino:()=>o('<path d="M60 6 84 44H72l18 28H30l18-28H36z"/>',COL.tea,COL.tur)+o('<rect x="54" y="72" width="12" height="16"/>','#B9875A'),
 montana:()=>IL.ocio(),
};
// línea de suelo con un punto al final, como en los iconos de referencia: se mide cada dibujo una vez
const SUELO={};
function medirIL(){try{const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg');sv.setAttribute('viewBox','0 0 120 100');sv.setAttribute('width','120');sv.setAttribute('height','100');sv.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';document.body.appendChild(sv);
 for(const k in IL){if(k==='nivel')continue;const g=document.createElementNS(ns,'g');g.innerHTML=IL[k]();sv.appendChild(g);try{const b=g.getBBox();if(b.width)SUELO[k]=[b.x+.8*5,b.x+b.width,b.y+b.height]}catch(e){}g.remove()}
 sv.remove()}catch(e){}}
const suelo=k=>{const b=SUELO[k];if(!b)return'';const y=Math.min(b[2]+1.3,97.5),x0=Math.max(b[0]-3,3),x1=Math.min(b[1]+3,107);return`<path d="M${x0.toFixed(1)} ${y.toFixed(1)}H${x1.toFixed(1)}" stroke="${TINTA}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${(x1+7).toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="${TINTA}"/>`};
const il=(n,c='il')=>{const k=IL[n]?n:'basicos';return`<svg class="${c}" viewBox="0 0 120 100" aria-hidden="true">${IL[k]()}${suelo(k)}</svg>`};
const ilCat=(cat)=>il(IL[cat]?cat:'basicos');
medirIL();

// Sello de capítulo completado: borde perforado, anillo con los seis colores de Latido
function sello(cat){
 const cols=['#FFC531','#FF5A5F','#3D7BFF','#2CC4F4','#1ED8BE','#12A8A0'];
 const L=2*Math.PI*78, seg=L/6;
 const aros=cols.map((c,i)=>`<circle cx="100" cy="100" r="78" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${seg.toFixed(2)} ${(L-seg).toFixed(2)}" stroke-dashoffset="${(-i*seg).toFixed(2)}" transform="rotate(-90 100 100)"/>`).join('');
 return `<svg class="sello" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="#F4EFE6" stroke="${TINTA}" stroke-width="3"/><circle cx="100" cy="100" r="94" fill="none" stroke="var(--card)" stroke-width="9" stroke-dasharray="0 11.8" stroke-linecap="round"/>${aros}<circle cx="100" cy="100" r="68" fill="#FFFFFF" stroke="${TINTA}" stroke-width="3"/><g transform="translate(46 50) scale(.9)">${(IL[cat]||IL.trofeo)()}</g></svg>`;
}

// ===== Fondos del feed: paisajes suizos hechos con código (400×860) =====
function azar(s){return()=>{s=s*16807%2147483647;return(s-1)/2147483646}}
function pico(cx,base,w,h,c,cs,nieve,ns){
 const l=cx-w/2,r=cx+w/2,t=base-h,k=.26;
 let s=`<path d="M${l} ${base}L${cx} ${t}L${r} ${base}z" fill="${c}"/><path d="M${cx} ${t}L${r} ${base}L${cx+w*.06} ${base}z" fill="${cs}"/>`;
 if(nieve){const yl=t+h*k,xl=cx-w/2*k,xr=cx+w/2*k;
  s+=`<path d="M${cx} ${t}L${xr} ${yl}L${cx+w*.07} ${yl-h*.05}L${cx} ${yl+h*.04}L${cx-w*.06} ${yl-h*.06}L${xl} ${yl}z" fill="${nieve}"/><path d="M${cx} ${t}L${xr} ${yl}L${cx+w*.07} ${yl-h*.05}L${cx+w*.02} ${yl}z" fill="${ns}"/>`;}
 return s;
}
function abeto(x,y,h,c){
 const t=[[.22,.38],[.12,.38],[.3,.68],[.17,.68],[.38,1]];
 const der=t.map(([a,b])=>`L${(x+a*h).toFixed(1)} ${(y-h+b*h).toFixed(1)}`).join('');
 const izq=t.slice().reverse().map(([a,b])=>`L${(x-a*h).toFixed(1)} ${(y-h+b*h).toFixed(1)}`).join('');
 return `<path d="M${x} ${y-h}${der}${izq}z" fill="${c}"/>`;
}
function estrellas(r,n,hmax){let s='';for(let i=0;i<n;i++){s+=`<circle cx="${(r()*400).toFixed(1)}" cy="${(r()*hmax).toFixed(1)}" r="${(r()*1.3+.3).toFixed(2)}" fill="#fff" opacity="${(r()*.6+.3).toFixed(2)}"/>`}return s}
const cielo=(id,a,b,y2=1)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="860" fill="url(#${id})"/>`;
const ESCENAS={
 suave(u,K=['#E6EDFF','#EEF3FF','#E3E9F6','#D7DFF0'],op=.2){let s=`<defs><linearGradient id="s${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K[0]}"/><stop offset="1" stop-color="${K[1]}"/></linearGradient><filter id="b${u}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="38"/></filter></defs><rect width="400" height="860" fill="url(#s${u})"/>`;
  s+=`<g filter="url(#b${u})" opacity="${op}">`+[[40,120,110,'#2CC4F4'],[370,290,130,'#4A76EF'],[20,610,120,'#FFC531'],[380,720,120,'#FF5A5F'],[200,450,90,'#1ED8BE']].map(([x,y,r,c])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')+'</g>';
  s+=`<path d="M-10 860V706l78-78 52 44 86-104 76 74 48-36 80 70v184z" fill="${K[2]}"/><path d="M-10 860V764l96-58 70 40 92-66 84 58 78-34v156z" fill="${K[3]}"/>`;
  return s},
 oscuro(u){return ESCENAS.suave(u,['#1A2034','#1A2440','#1B2132','#161B2A'],.26)},
 alpes(u){const r=azar(11);let s=cielo('c'+u,'#0A1330','#2C467C')+estrellas(r,70,520);
  s+='<circle cx="300" cy="150" r="34" fill="#F3EBD3"/><circle cx="290" cy="140" r="7" fill="#E4D9B8"/><circle cx="312" cy="162" r="5" fill="#E4D9B8"/>';
  [[-10,600,220,230],[90,600,200,190],[190,600,240,260],[300,600,210,200],[400,600,230,240]].forEach(([x,b,w,h])=>s+=pico(x,b,w,h,'#3D5690','#2D4374','#C9D5EE','#A8B8DC'));
  [[40,690,260,210],[230,690,280,250],[400,690,240,190]].forEach(([x,b,w,h])=>s+=pico(x,b,w,h,'#22375F','#1A2B4D','#9FB2D6','#8296BE'));
  s+='<path d="M0 700Q110 650 210 688T400 676V860H0z" fill="#111D38"/><path d="M0 760Q150 724 260 752T400 740V860H0z" fill="#0B1428"/>';
  s+='<circle cx="122" cy="712" r="40" fill="#FFC531" opacity=".12"/><path d="M98 724l24-20 24 20v26H98z" fill="#2A2238"/><path d="M92 726l30-26 30 26" fill="none" stroke="#3A2E44" stroke-width="5"/><rect x="106" y="728" width="9" height="9" fill="#FFC531"/><rect x="127" y="728" width="9" height="9" fill="#FFC531"/>';
  [[30,722,48],[58,716,38],[180,712,44],[214,718,56],[330,708,50],[362,716,40],[20,800,70],[300,790,80],[380,800,64]].forEach(([x,y,h])=>s+=abeto(x,y,h,'#081022'));
  return s},
 lago(u){let s=cielo('c'+u,'#F2876A','#FFD9A8',.72);
  s+='<circle cx="200" cy="520" r="62" fill="#FFF1CC"/><circle cx="200" cy="520" r="96" fill="#FFF1CC" opacity=".25"/>';
  [[60,600,260,200],[240,600,300,240],[400,600,240,180]].forEach(([x,b,w,h])=>s+=pico(x,b,w,h,'#C27E8E','#AD6C80','#F7D9D6','#E9C3C3'));
  [[-20,620,300,180],[330,620,320,210]].forEach(([x,b,w,h])=>s+=pico(x,b,w,h,'#8C5A80','#784C70'));
  s+=`<defs><linearGradient id="l${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5D8C"/><stop offset="1" stop-color="#2E2450"/></linearGradient></defs><rect y="612" width="400" height="248" fill="url(#l${u})"/>`;
  [[640,100],[662,68],[686,44],[712,28]].forEach(([y,w])=>s+=`<rect x="${200-w/2}" y="${y}" width="${w}" height="4" rx="2" fill="#FFE3B0" opacity=".7"/>`);
  s+='<path d="M0 780Q100 760 180 790T400 770V860H0z" fill="#21193D"/>';
  return s},
 bosque(u){const r=azar(5);let s=cielo('c'+u,'#3A4B5A','#7D919C');
  for(let i=0;i<14;i++)s+=abeto(i*32-10+r()*10,560+r()*20,110+r()*40,'#62757F');
  s+='<rect y="520" width="400" height="120" fill="#C9D4D9" opacity=".25"/>';
  for(let i=0;i<11;i++)s+=abeto(i*40-10+r()*14,660+r()*24,160+r()*60,'#3E505A');
  s+='<rect y="620" width="400" height="90" fill="#DDE5E8" opacity=".18"/>';
  for(let i=0;i<8;i++)s+=abeto(i*56-20+r()*20,820+r()*30,240+r()*80,'#1C2A32');
  s+='<rect y="800" width="400" height="60" fill="#121C22"/>';
  return s},
 ciudad(u){const r=azar(23);let s=cielo('c'+u,'#0B1430','#24406E')+estrellas(r,40,360);
  let x=-10;while(x<410){const w=36+r()*46,h=140+r()*220,y=720-h;s+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#1A2B4E"/>`;
   for(let wy=y+14;wy<700;wy+=22)for(let wx=x+8;wx<x+w-10;wx+=14)if(r()>.62)s+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="9" fill="#FFC531" opacity="${(r()*.5+.5).toFixed(2)}"/>`;
   x+=w+4}
  x=-20;while(x<420){const w=50+r()*60,h=80+r()*120,y=780-h;s+=`<path d="M${x.toFixed(0)} 780V${(y+16).toFixed(0)}l${(w/2).toFixed(0)}-16l${(w/2).toFixed(0)} 16V780z" fill="#0F1A33"/>`;
   for(let wy=y+24;wy<770;wy+=24)for(let wx=x+10;wx<x+w-12;wx+=16)if(r()>.7)s+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="7" height="10" fill="#FFD36B"/>`;
   x+=w+6}
  s+='<rect y="776" width="400" height="84" fill="#0A1124"/><path d="M0 800h400" stroke="#3D7BFF" stroke-width="2" opacity=".5"/>';
  return s},
 nieve(u){let s='<rect width="400" height="860" fill="#F3F5F9"/><circle cx="300" cy="170" r="30" fill="none" stroke="#C3CCDC" stroke-width="3"/>';
  s+='<path d="M-10 640 70 470l50 80 80-170 90 160 50-70 70 170" fill="none" stroke="#B9C4D6" stroke-width="3" stroke-linejoin="round"/><path d="M-10 700 90 600l60 50 90-90 80 70 90-40" fill="none" stroke="#D3DAE6" stroke-width="3" stroke-linejoin="round"/><path d="M170 420l30 30 20-14 22 24" fill="none" stroke="#B9C4D6" stroke-width="3" stroke-linejoin="round"/>';
  const cols=['#FFC531','#FF5A5F','#3D7BFF','#2CC4F4','#1ED8BE','#12A8A0'];cols.forEach((c,i)=>s+=`<rect x="${140+i*20}" y="780" width="20" height="5" fill="${c}"/>`);return s},
 banda(u){let s='<rect width="400" height="860" fill="#161A26"/>';
  const cols=['#FFC531','#FF5A5F','#3D7BFF','#2CC4F4','#1ED8BE','#12A8A0'];
  cols.forEach((c,i)=>s+=`<path d="M${-200+i*44} 1000L${260+i*44} 520L${304+i*44} 520L${-156+i*44} 1000z" fill="${c}"/>`);
  cols.forEach((c,i)=>s+=`<path d="M${180+i*44} 340L${560+i*44} -60L${604+i*44} -60L${224+i*44} 340z" fill="${c}" opacity=".9"/>`);
  return s},
};
let nEsc=0;
const escena=(id)=>`<svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(ESCENAS[id]||ESCENAS.alpes)('e'+(nEsc++))}</svg>`;

// ===== utilidades =====
const $=(s,r=document)=>r.querySelector(s);
const mezclar=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const elegir=a=>a[Math.floor(Math.random()*a.length)];
const f2=n=>String(n).padStart(2,'0');
const fecha=d=>d.getFullYear()+'-'+f2(d.getMonth()+1)+'-'+f2(d.getDate());
const hoy=()=>fecha(new Date());
const ayer=()=>{const d=new Date();d.setDate(d.getDate()-1);return fecha(d)};
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const TTS='speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
const app=$('#app'),vista=$('#vista'),capa=$('#capa'),hoja=$('#hoja'),avisoEl=$('#aviso');

// ===== estado (solo en este navegador) =====
const CLAVE='diccio-latido-v1';
const BASE=()=>({v3:1,onb:0,pista:0,plus:false,test:0,cuenta:null,
 perfil:{nombre:'',metas:[],zona:'',nivel:'A1',dia:5,temas:['basicos','papeles'],suizo:'si',fondo:'suave',aviso:notificationSettings()},
 aj:{tema:'dia',estilo:'moderno',trad:true,color:true,auto:false,vel:.9},
 seguir:['basicos','papeles','suizo','helvetismos'],
 w:{},favs:[],listas:[{id:'repaso',n:'Para repasar',ids:[]}],propias:[],hist:[],
 dia:{f:'',vistas:[]},racha:{n:0,f:''},dias:[],camino:{},records:{},stats:{r:0,ok:0}});
let S=BASE();
function cargar(d){ d=persistence.load(d);
 let x=d&&typeof d==='object'&&!Array.isArray(d)?d:null;
 if(!x){try{x=JSON.parse(localStorage.getItem(CLAVE)||'null')}catch(e){}}
 if(x){const b=BASE();S=Object.assign(b,x);S.perfil=Object.assign(BASE().perfil,x.perfil||{});S.aj=Object.assign(BASE().aj,x.aj||{});if(!x.v3){S.v3=1;S.aj.tema='dia';S.aj.estilo='moderno';if(S.perfil.fondo==='alpes')S.perfil.fondo='suave'}}
}
function guardar(){ persistence.save(S); }


// ===== palabras =====
const PAL=WORDS.palabras.map(p=>({id:p.id,cat:p.tema,tipo:p.tipo,w:p.palabra,ex:p.extra||'',ipa:p.ipa||'',es:p.es,ej:p.ejemplo||'',ejEs:p.ejemploEs||'',niv:p.nivel,nota:p.nota||'',alt:p.enAlemania?'DE:'+p.enAlemania:p.estandar?'STD:'+p.estandar:''})); const POR=Object.fromEntries(PAL.map(p=>[p.id,p]));
const forma=p=>{const m=/\*([^*]+)\*/.exec(p.ej||'');return m?m[1]:p.w};
const ejHTML=p=>esc(p.ej).replace(/\*([^*]+)\*/,'<b>$1</b>');
const ejHueco=p=>esc(p.ej).replace(/\*([^*]+)\*/,'<span class="hueco"></span>');
const tipoTxt=p=>esSust(p)&&p.ex==='='?'plural':TIPO[p.tipo]||'';
const extra=p=>{if(esSust(p)){if(p.ex==='=')return'Solo se usa en plural';if(!p.ex||p.ex==='—')return'Sin plural';return'Plural: die '+p.ex}if(p.tipo==='v'&&p.ex)return'Pasado: '+p.ex;return''};
const altTxt=p=>p.alt.startsWith('DE:')?'En Alemania se dice «'+p.alt.slice(3)+'»':p.alt.startsWith('STD:')?'En alemán estándar: «'+p.alt.slice(4)+'»':'';
const lemaHTML=p=>renderLema(p,S.aj.color);
const palabrasDe=c=>c==='propias'?S.propias:PAL.filter(CATS[c]?.v||(p=>p.cat===c));
const libre=c=>contentAvailable(CATS[c],S.plus);
const ws=id=>S.w[id]||(S.w[id]={v:0,ok:0,ko:0,c:0});
const NIV=Object.fromEntries(['A0',...LEVELS].map((n,i)=>[n,Math.max(0,i-1)]));
function pool(){const s=new Set();Object.keys(CATS).forEach(c=>{if(libre(c))palabrasDe(c).forEach(p=>s.add(p))});S.propias.forEach(p=>s.add(p));let a=[...s];if(S.perfil.suizo==='no')a=a.filter(p=>p.cat!=='suizo');return levelPool(a,S.perfil.nivel)}
function poolFeed(){const s=new Set();(S.seguir||[]).forEach(c=>{if(CATS[c]&&libre(c))palabrasDe(c).forEach(p=>s.add(p))});S.propias.forEach(p=>s.add(p));let a=[...s];if(S.perfil.suizo==='no')a=a.filter(p=>p.cat!=='suizo');a=levelPool(a,S.perfil.nivel);if(a.length<12)pool().forEach(p=>{if(!a.includes(p))a.push(p)});return a}
const vistas=()=>Object.keys(S.w).filter(k=>S.w[k].v).length;
const aprendidas=()=>Object.keys(S.w).filter(k=>S.w[k].c>=3).length;
const fallos=()=>Object.keys(S.w).filter(k=>S.w[k].ko>S.w[k].ok&&POR[k]).map(k=>POR[k]);
const paraRepasar=()=>{const l=S.listas.find(x=>x.id==='repaso');const s=new Set([...(l?l.ids:[]),...fallos().map(p=>p.id)]);return[...s].map(id=>POR[id]).filter(Boolean)};
const racha=()=>S.racha.f===hoy()||S.racha.f===ayer()?S.racha.n:0;
const ZONAS={zh:'Zúrich',be:'Berna',bs:'Basilea',lu:'Lucerna',sg:'San Galo',ag:'Argovia',otra:'Suiza',fuera:'Fuera de Suiza'};
const ESTILOS=[{id:'moderno',t:'Moderna',f:'Poppins,sans-serif',libre:1},{id:'clasico',t:'Clásica',f:'Fraunces,Georgia,serif',libre:1},{id:'mano',t:'A mano',f:'Caveat,cursive'}];

// ===== voz =====
let vozDE=null;
const pronunciation=createPronunciation({getPreferences:()=>S.aj,onStatus:aviso,onStarted:(text,voice)=>window.dispatchEvent(new CustomEvent('diccio:spoken',{detail:{text,voice:voice.name,lang:voice.lang}}))});
function voces(){vozDE=pronunciation.supported()?{lang:'de-DE'}:null}
function decir(t){return pronunciation.speak(t)}
function elegirNivel(){abrirHoja(`<div class="level-list"><h3>Nivel y dificultad</h3><p class="mut">Descubre y las partidas generales usan palabras de este nivel.</p>${LEVELS.map(level=>`<button class="opt" data-a="ajNivel" data-v="${level}" aria-pressed="${S.perfil.nivel===level}"><div><b>${level} · ${LEVEL_NAMES[level]}</b><small>${PAL.filter(p=>p.niv===level).length} palabras · ${LEVEL_DESCRIPTIONS[level]}</small></div><span class="ck">${ic('check')}</span></button>`).join('')}</div><div class="level-footer"><button class="btn" data-a="test"><span>Evaluar mi vocabulario</span><small>24 preguntas</small></button></div>`);hoja.dataset.tipo='nivel'}

// ===== avisos, hojas y pantallas =====
let tAviso;
function aviso(t){avisoEl.textContent=t;avisoEl.classList.add('on');clearTimeout(tAviso);tAviso=setTimeout(()=>avisoEl.classList.remove('on'),2300)}
function abrirHoja(html,centro){hoja.innerHTML=`<div class="velo" data-a="cerrarHoja"></div><div class="panel">${centro?'':'<div class="asa"></div>'}${html}</div>`;hoja.className='on'+(centro?' centro':'');hoja.dataset.tipo=''}
function cerrarHoja(){const t=hoja.dataset.tipo;hoja.className='';hoja.innerHTML='';hoja.dataset.tipo='';if(t==='temas'&&temasCambio)refrescar()}
function abrir(html,cls=''){const d=document.createElement('section');d.className='pant '+cls;d.innerHTML=html;capa.appendChild(d);return d}
function cerrar(){const u=capa.lastElementChild;if(!u)return;if(u._alCerrar)u._alCerrar();u.remove();refrescar()}
const tb=(t,der)=>`<header class="tb"><button class="rb" data-a="cerrar" aria-label="Volver">${ic('atras')}</button><h2>${t}</h2>${der||'<span class="hueco"></span>'}</header>`;
let alConfirmar=null;
function confirmar(t,d,b,fn){alConfirmar=fn;abrirHoja(`<h3>${t}</h3><p class="mut" style="margin-top:8px">${d}</p><div class="dos"><button class="btn sec" data-a="cerrarHoja">Cancelar</button><button class="btn" style="background:var(--ko)" data-a="si">${b}</button></div>`,true)}

// ===== pestañas =====
let tab='descubre',subB='guardadas',temasCambio=false;
const VISTAS={descubre:vPalabras,juegos:vJuegosB,ruta:vRutaB,bolsillo:vBolsillo,yo:vYo};
const ALIAS={palabras:'descubre',temas:'descubre',camino:'ruta',juega:'juegos',practicar:'juegos',mochila:'bolsillo',perfil:'yo'};
const MONTAR={descubre:montarPalabras,ruta:()=>{$('.nodo.ahora')?.scrollIntoView({block:'center'})}};
function irTab(t){clearTimeout(tVista);iVista=-1;t=ALIAS[t]||t;if(!VISTAS[t])t='descubre';tab=t;temasCambio=false;capa.innerHTML='';cerrarHoja();pararQuiz();pintar()}
function pintar(){
 app.classList.toggle('enfeed',tab==='descubre');
 const f=FONDOS.find(x=>x.id===S.perfil.fondo)||FONDOS[0];
 app.classList.toggle('fclaro',tab==='descubre'&&!!f.claro);
 document.querySelectorAll('#barra button').forEach(b=>{if(b.dataset.v===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 vista.innerHTML=VISTAS[tab]();
 if(tab==='yo'&&CMP!=='todos')centerComparison(false);
 if(MONTAR[tab])MONTAR[tab]();
}
function refrescar(){if(tab==='descubre'){if(temasCambio){temasCambio=false;pintar()}else actMeta();return}const sc=vista.querySelector('.scr');const y=sc?sc.scrollTop:0;pintar();const s2=vista.querySelector('.scr');if(s2)s2.scrollTop=y}
function aplicarTema(){app.classList.toggle('noche',S.aj.tema==='noche');app.classList.toggle('clasico',S.aj.estilo==='clasico');app.classList.toggle('mano',S.aj.estilo==='mano');syncStatusBar(app)}

// ===== Palabras: el feed =====
let cola=[],iVista=-1,tVista=null,diaP=null;
function palabraDelDia(base){const h=[...hoy()].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);const o=base.slice().sort((a,b)=>a.id<b.id?-1:1);return o[h%o.length]}
function rellenar(){
 const base=poolFeed();if(!base.length)return;
 const nv=NIV[S.perfil.nivel]||0,dist=p=>Math.max(0,(NIV[p.niv]??0)-nv);
 const orden=mezclar(base).sort((a,b)=>((ws(a.id).v>0)-(ws(b.id).v>0))||(dist(a)-dist(b)));
 const rec=new Set(cola.slice(-10).map(p=>p.id));
 const primera=!cola.length;let n=0;
 for(const p of orden){if(n>=12)break;if(rec.has(p.id)&&base.length>14)continue;cola.push(p);rec.add(p.id);n++}
 if(primera){diaP=palabraDelDia(base);const k=cola.indexOf(diaP);if(k>0)cola.splice(k,1);if(k!==0)cola.unshift(diaP)}
}
function tarjeta(p,i){
 const fs=titleSize(p);
 const enRep=S.listas[0].ids.includes(p.id),fav=S.favs.includes(p.id),ex=extra(p);
 return `<section class="pal" data-i="${i}"><article class="pcard">
 ${i===0&&p===diaP?`<span class="chipdia">${ic('llama')} Palabra del día</span>`:''}
 <h2 class="w" lang="de" style="--fs:${fs}px">${renderTitle(p,S.aj.color)}</h2>
 <div class="wbtn"><button class="pron" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(completa(p))}">${p.ipa?'['+esc(p.ipa)+']':'Escuchar'} ${ic('alt')}</button>${p.ej?`<button class="frase" data-a="frase" aria-expanded="false" aria-controls="ej-${i}" aria-label="Ver en una frase" title="Ver en una frase">${ic('comillas')}</button>`:''}</div>
 <p class="def"><i>(${tipoTxt(p)})</i> ${esc(p.es)}</p>
 ${ex?`<p class="ext" lang="de">${esc(ex)}</p>`:''}
 ${p.ej?`<p class="ej" id="ej-${i}" hidden><span lang="de">${ejHTML(p)}</span>${S.aj.trad&&p.ejEs?`<small>${esc(p.ejEs)}</small>`:''}</p>`:''}
 ${p.alt?`<span class="nch">${ic('cruz')}${esc(altTxt(p))}</span>`:''}
 <div class="acc">
  <button class="mk ${enRep?'on':''}" data-a="marcar" data-v="${esc(p.id)}" aria-pressed="${enRep}">${ic('mochila')}<span>${enRep?'En tu mochila':'Guardar'}</span></button>
  <button class="fav ${fav?'on':''}" data-a="fav" data-v="${esc(p.id)}" aria-pressed="${fav}" aria-label="Me gusta">${ic('corazon')}</button>
  <button class="mas" data-a="mas" data-v="${esc(p.id)}" aria-label="Más: ficha, listas y compartir">${ic('mas3')}</button>
 </div></article></section>`;
}
function vPalabras(){
 const f=FONDOS.find(x=>x.id===S.perfil.fondo)||FONDOS[0];
 cola=[];iVista=-1;rellenar();
 return `<div class="fondo-${f.id} ${f.claro?'fclaro':'foscuro'}" style="position:absolute;inset:0">
 <div id="fondo">${escena(f.id)}</div>
 <div class="feed" id="feed" tabindex="-1">${cola.map(tarjeta).join('')}</div>
 <div class="feedtop">
  <button class="temachip" data-a="temasFeed" aria-label="Elegir los temas de tus palabras">${ic('rejilla')}<span>Temas</span>${ic('abajo')}</button>
  ${anillo(1)}
 </div>
 ${S.pista?'':`<button class="pista" data-a="sigPal">${ic('arriba')}Desliza hacia arriba</button>`}</div>`;
}
function montarPalabras(){
 const fe=$('#feed');let t=null;
 fe.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>enPalabra(Math.round(fe.scrollTop/fe.clientHeight)),120);if(!S.pista&&fe.scrollTop>40){S.pista=1;guardar();const p=$('.pista');if(p)p.remove()}},{passive:true});
 let y0=null;
 fe.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return;y0=e.clientY;e.preventDefault()});
 fe.addEventListener('pointerup',e=>{if(y0===null)return;const dy=y0-e.clientY;y0=null;if(Math.abs(dy)>30)fe.scrollBy({top:Math.sign(dy)*fe.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 fe.addEventListener('pointerleave',()=>{y0=null});
 enPalabra(0);actMeta();
}
function enPalabra(i){ if(document.hidden)return;
 if(i===iVista)return;iVista=i;clearTimeout(tVista);const p=cola[i];if(!p)return;
 tVista=setTimeout(()=>verPalabra(p),700);
 if(S.aj.auto&&i>0)decir(completa(p));
 if(i>=cola.length-4){const fe=$('#feed'),ini=cola.length;rellenar();fe.insertAdjacentHTML('beforeend',cola.slice(ini).map((q,k)=>tarjeta(q,ini+k)).join(''))}
}
function hoyReset(){if(S.dia.f!==hoy())S.dia={f:hoy(),vistas:[]}}
function verPalabra(p){
 const w=ws(p.id);w.v++;S.hist=S.hist.filter(h=>h[0]!==p.id);S.hist.unshift([p.id,Date.now()]);if(S.hist.length>300)S.hist.length=300;
 hoyReset();if(!S.dia.vistas.includes(p.id)){S.dia.vistas.push(p.id);if(S.dia.vistas.length===S.perfil.dia)cumplido()}
 guardar();actMeta();
}
function actMeta(){hoyReset();const n=Math.min(S.dia.vistas.length,S.perfil.dia),m=$('#metaN');if(m){m.textContent=n+'/'+S.perfil.dia;const r=$('#metaR');if(r){r.style.strokeDashoffset=(113.1*(1-n/S.perfil.dia)).toFixed(1);r.style.opacity=n?1:0}}}
// anillo del objetivo diario (en el feed lleva ids para actualizarse al deslizar)
function anillo(enFeed){hoyReset();const n=Math.min(S.dia.vistas.length,S.perfil.dia),k=n/S.perfil.dia;return `<button class="anillo" data-a="stats" aria-label="Objetivo de hoy: ${n} de ${S.perfil.dia} palabras"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="base" cx="22" cy="22" r="18"/><circle class="prog" ${enFeed?'id="metaR"':''} cx="22" cy="22" r="18" stroke-dasharray="113.1" style="stroke-dashoffset:${(113.1*(1-k)).toFixed(1)};opacity:${n?1:0}"/></svg><span ${enFeed?'id="metaN"':''}>${n}/${S.perfil.dia}</span></button>`}
function etiquetaTemas(){const c=(S.seguir||[]).filter(x=>CATS[x]);if(!c.length)return'Todos los temas';return c.length>1?CATS[c[0]].t+' +'+(c.length-1):CATS[c[0]].t}
function cumplido(){
 const h=hoy();if(S.racha.f!==h){S.racha.n=S.racha.f===ayer()?S.racha.n+1:1;S.racha.f=h;if(!S.dias.includes(h))S.dias.push(h);S.dias=S.dias.slice(-60)}
 guardar();
 setTimeout(()=>abrirHoja(`<img class="goal-logo" src="/marca/diccio-icono.svg" alt="Diccio" width="86" height="86" style="margin:0 auto 12px;animation:bota 1.3s ease-in-out infinite"><h3>¡Objetivo de hoy cumplido!</h3><p class="mut" style="margin-top:8px">${S.perfil.dia} palabras nuevas. Llevas ${racha()} ${racha()===1?'día':'días'} seguidos aprendiendo alemán.</p>${semana()}<button class="btn" data-a="cerrarHoja">Seguir aprendiendo</button>`,true),500);
}
function semana(){
 const d=new Date(),dow=(d.getDay()+6)%7,lun=new Date(d);lun.setDate(d.getDate()-dow);
 return `<div class="semana">${['L','M','X','J','V','S','D'].map((l,i)=>{const x=new Date(lun);x.setDate(lun.getDate()+i);const f=fecha(x),si=S.dias.includes(f);return `<div class="${si?'si':''} ${f===hoy()?'hoy':''}"><i>${si?ic('llama'):''}</i>${l}</div>`}).join('')}</div>`;
}
function hStats(){
 hoyReset();const tot=S.stats.r,pc=tot?Math.round(S.stats.ok/tot*100):0;
 abrirHoja(`<h3>Tu progreso</h3><p class="mut">Hoy llevas ${Math.min(S.dia.vistas.length,S.perfil.dia)} de ${S.perfil.dia} palabras</p>
 <div class="stats"><div><b>${ic('llama')}${racha()}</b><span>días de racha</span></div><div><b>${vistas()}</b><span>vistas</span></div><div><b>${aprendidas()}</b><span>aprendidas</span></div></div>
 ${semana()}
 <div class="stats" style="margin-top:0"><div><b>${pc}%</b><span>aciertos</span></div><div><b>${S.perfil.nivel}</b><span>tu nivel</span></div><div><b>${S.favs.length}</b><span>me gustan</span></div></div>
 <div class="dos"><button class="btn sec" data-a="ajDia">Cambiar objetivo</button><button class="btn" data-a="cerrarHoja">Seguir</button></div>`);
}
function hDia(){abrirHoja(`<h3>Tu objetivo diario</h3><p class="mut" style="margin-bottom:16px">¿Cuántas palabras nuevas quieres ver cada día?</p>${[[3,'Tranquilo'],[5,'Normal'],[10,'En serio'],[15,'A tope']].map(([n,t])=>`<button class="opt" data-a="ajDiaN" data-v="${n}" aria-pressed="${S.perfil.dia===n}"><div>${n} palabras<small>${t}</small></div><span class="ck">${ic('check')}</span></button>`).join('')}`)}
function hInfo(id){
 const p=POR[id];if(!p)return;const C=CATS[p.cat],ex=extra(p),fav=S.favs.includes(id);
 abrirHoja(`<div style="display:flex;align-items:center;gap:12px"><div style="flex:1"><h3 lang="de"${p.w.length>=20?' class="long-word"':''}>${lemaHTML(p)}</h3><p class="mut">${p.ipa?'['+esc(p.ipa)+'] · ':''}${tipoTxt(p)}${p.niv?' · '+p.niv:''}${C?' · '+C.t:''}</p></div><button class="rb" data-a="decir" data-v="${esc(id)}" aria-label="Escuchar ${esc(completa(p))}">${ic('alt')}</button></div>
 <h4>Significado</h4><p style="font-size:19px">${esc(p.es)}</p>
 ${ex?`<h4>${esSust(p)?'Plural':'Pasado'}</h4><p lang="de">${esc(ex.replace(/^(Plural|Pasado): /,''))}</p>`:''}
 ${p.ej?`<h4>Ejemplo</h4><p lang="de" style="font-size:17px">${ejHTML(p)}</p><p class="mut">${esc(p.ejEs)}</p>`:''}
 ${p.nota?`<div class="nota">${esc(p.nota)}</div>`:''}
 ${p.alt?`<div class="nota ch">${ic('cruz')}<span>${esc(altTxt(p))}</span></div>`:''}
 <div class="dos ficha-acc"><button class="btn sec" data-a="aLista" data-v="${esc(id)}">${ic('lista')} A una lista</button><button class="btn${fav?' sec':''}" data-a="fav" data-v="${esc(id)}" data-hoja="1" aria-pressed="${fav}">${ic('corazon')} ${fav?'Te gusta':'Me gusta'}</button></div>`);
 hoja.dataset.tipo='info';hoja.dataset.id=id;
}
function hLista(id){
 abrirHoja(`<h3>Añadir a una lista</h3><p class="list-word" lang="de">${lemaHTML(POR[id])}</p><div style="margin-top:16px">${S.listas.map(l=>`<button class="opt" data-a="enLista" data-v="${esc(l.id+'|'+id)}" aria-pressed="${l.ids.includes(id)}"><div>${esc(nomLista(l))}<small>${l.ids.length} ${l.ids.length===1?'palabra':'palabras'}</small></div><span class="ck">${ic('check')}</span></button>`).join('')}</div>
 <form class="dos" data-f="nuevaLista" data-v="${esc(id)}" style="grid-template-columns:minmax(0,1fr) auto;margin-top:6px"><input class="inp" id="nl" placeholder="Nueva lista" maxlength="40" autocomplete="off" aria-label="Nombre de la nueva lista"><button class="btn peq">Crear</button></form>
 <button class="btn" data-a="cerrarHoja" style="margin-top:18px">Listo</button>`);
}
function hMas(id){
 const p=POR[id];if(!p)return;
 abrirHoja(`<h3 lang="de"${p.w.length>=20?' class="long-word"':''}>${lemaHTML(p)}</h3><p class="mut">${esc(p.es)}</p><div class="grupo" style="margin-top:16px">
 <button class="aj" data-a="info" data-v="${esc(id)}">${ic('info')}<div><b>Ver la ficha</b><small>Plural, ejemplo y notas</small></div>${ic('sig')}</button>
 <button class="aj" data-a="decir" data-v="${esc(id)}">${ic('alt')}<div><b>Escuchar otra vez</b></div></button>
 <button class="aj" data-a="aLista" data-v="${esc(id)}">${ic('lista')}<div><b>Añadir a una lista</b></div>${ic('sig')}</button>
 <button class="aj" data-a="compartir" data-v="${esc(id)}">${ic('compartir')}<div><b>Copiar para compartir</b><small>Palabra, significado y ejemplo</small></div></button></div>`);
}
// menú de temas del feed: marcas los temas y tus palabras salen de ahí
const TEMAS_SEL=()=>[...new Set(SECCIONES.flatMap(s=>s.cats).filter(c=>!/^[ABC][12]$/.test(c)))];
const ONB_TEMAS=()=>[...new Set([...SECCIONES[0].cats,...SECCIONES[1].cats])];
const selTodos=v=>v==='onb'?[ONB_TEMAS(),O?.d.temas||[]]:[TEMAS_SEL(),S.seguir];
const htmlTodos=v=>{const[ids,selected]=selTodos(v),summary=topicSelection(selected,ids);return `<span>${summary.count} de ${summary.total} temas</span><button class="todos" data-a="todos" data-v="${v}">${summary.all?ic('x')+'Quitar todos':ic('check')+'Seleccionar todos'}</button>`};
const filaTodos=v=>`<div class="todos-f" data-v="${v}">${htmlTodos(v)}</div>`;
function refTodos(){document.querySelectorAll('.todos-f').forEach(row=>{const focused=row.contains(document.activeElement);row.innerHTML=htmlTodos(row.dataset.v);if(focused)row.querySelector('button').focus({preventScroll:true})})}
const chipTema=c=>{const lk=!libre(c);return `<button data-a="${lk?'plus':'chipTema'}" data-v="${c}" aria-pressed="${!lk&&S.seguir.includes(c)}">${il(IL[c]?c:'basicos','')}${esc(CATS[c].t)}${lk?ic('candado','lk'):''}</button>`};
function hTemas(){
 abrirHoja(`<h3>¿Qué temas te interesan?</h3><p class="mut">Marca temas y tus palabras nuevas saldrán de ahí.</p>${filaTodos('temas')}
 ${SECCIONES.filter(s=>!s.cats.every(c=>/^[ABC][12]$/.test(c))).map(s=>`<h4>${s.t}</h4><div class="chips">${s.cats.map(chipTema).join('')}</div>`).join('')}
 <div class="dos"><button class="btn sec" data-a="explorar">Ver temas</button><button class="btn" data-a="cerrarHoja">Listo</button></div>`);
 hoja.dataset.tipo='temas';
}
const nomLista=l=>l.id==='repaso'?'Guardadas':l.n;
function marcarGuardar(id,on){marcarBotones(`.acc [data-a="marcar"][data-v="${CSS.escape(id)}"]`,on);document.querySelectorAll(`.acc [data-a="marcar"][data-v="${CSS.escape(id)}"] span`).forEach(s=>{s.textContent=on?'En tu mochila':'Guardar'});if(tab==='bolsillo')refrescar()}
function marcarBotones(sel,on){document.querySelectorAll(sel).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}

// ===== Temas =====
const bannerPlus=()=>'';
function tile(c,ancha){
 const C=CATS[c],n=palabrasDe(c).length,lk=!libre(c),nivel=/^[ABC][12]$/.test(c);
 return `<button class="card tile ${ancha?'ancha':''}" data-a="cat" data-v="${c}">${ilCat(c)}${lk?`<span class="lock">${ic('candado')}</span>`:S.seguir.includes(c)?`<span class="sigo" title="En tus palabras">${ic('check')}</span>`:''}<b>${nivel?C.d:C.t}</b><small>${ancha?C.d:n+' palabras'}</small></button>`;
}
function abrirTemas(){
 abrir(`${tb('Temas',`<button class="rb" data-a="buscar" aria-label="Buscar palabras">${ic('lupa')}</button>`)}<div class="cuerpo">
 <p class="mut" style="margin:0 2px">Toca un tema para ver sus palabras o jugar con ellas. Los que llevan ${ic('check','mini-ck')} ya salen al deslizar.</p>
 ${SECCIONES.map(s=>`<h2 class="sec-t">${s.t}</h2><div class="${s.tres?'g3':'g2'}">${s.cats.map((c,i)=>tile(c,s.ancha&&i===0)).join('')}</div>`).join('')}
 </div>`);
}
const filaPal=p=>`<div class="lpal"><button style="flex:1;text-align:left" data-a="info" data-v="${esc(p.id)}"><b lang="de">${lemaHTML(p)}</b><span>${esc(p.es)}</span></button><button class="rb" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(completa(p))}">${ic('alt')}</button></div>`;
function botonSeguir(c){const s=S.seguir.includes(c);return `<button class="btn peq sec" data-a="seguirCat" data-v="${c}" aria-pressed="${s}">${s?ic('check')+' Siguiendo':ic('mas')+' Seguir'}</button>`}
function abrirCat(c){
 const C=CATS[c],ps=palabrasDe(c),lk=!libre(c);
 abrir(`${tb(C.v&&/^[ABC][12]$/.test(c)?'Nivel '+C.t:C.t)}<div class="cuerpo"><div class="heroc">${ilCat(c)}<div><h1>${/^[ABC][12]$/.test(c)?C.d:C.t}</h1><p>${C.d} · ${ps.length} palabras</p></div></div>
 <div class="acciones">${lk?'':`<button class="btn peq" data-a="jugarCat" data-v="${c}">${ic('play')} Jugar</button><button class="btn peq sec" data-a="tarjCat" data-v="${c}">${ic('cartas')} Tarjetas</button>`}${C.v&&c!=='helvetismos'?'':botonSeguir(c)}</div>
 ${(lk?ps.slice(0,3):ps).map(filaPal).join('')}
 ${lk?`<div class="card candado">${il('plus','')}<h3 style="margin:0;font:700 22px var(--ff)">Este tema es de Plus</h3><p class="mut" style="margin:6px 0 16px">Desbloquea ${ps.length-3} palabras más y todos los temas.</p><button class="btn" data-a="plus">Ver Plus</button></div>`:''}</div>`);
}
function abrirBuscar(){
 const d=abrir(`${tb('Buscar')}<label class="buscar">${ic('lupa')}<input id="q" type="search" placeholder="En alemán o en español" autocomplete="off" aria-label="Buscar palabras"></label><div class="cuerpo" id="res"></div>`,'arriba');
 pintaRes('');setTimeout(()=>{const q=$('#q',d);if(q)q.focus()},60);
}
function pintaRes(q){
 const r=$('#res');if(!r)return;const t=norm(q.trim());
 if(!t){r.innerHTML=`<p class="mut">Prueba con «Wohnung», «tren» o «Grüezi».</p>${S.hist.slice(0,8).map(h=>POR[h[0]]).filter(Boolean).map(filaPal).join('')}`;return}
 const res=[...PAL,...S.propias].filter(p=>norm(p.w).includes(t)||norm(p.es).includes(t)).slice(0,50);
 r.innerHTML=res.length?res.map(filaPal).join(''):`<div class="vacio">${il('significa','')}<p>No encontramos «${esc(q)}». Puedes crearla tú y quedará en tu mochila.</p><button class="btn peq" data-a="nuevaPal" style="margin:14px auto 0">${ic('mas')} Añadir palabra</button></div>`;
}
function listaHTML(ids,ilu,vacio,extraB=''){
 const ps=ids.map(id=>POR[id]).filter(Boolean),v=esc(ps.map(p=>p.id).join('\u001f'));
 return ps.length?`<div class="acciones"><button class="btn peq" data-a="tarjIds" data-v="${v}">${ic('cartas')} Repasar</button><button class="btn peq sec" data-a="jugarIds" data-v="${v}">${ic('play')} Jugar</button>${extraB}</div>${ps.map(filaPal).join('')}`:`<div class="vacio">${il(ilu,'')}<p>${vacio}</p>${extraB?`<div class="acciones" style="justify-content:center;margin-top:14px">${extraB}</div>`:''}</div>`;
}
function pantallaLista(t,ids,ilu,vacio,extraB=''){return abrir(`${tb(t)}<div class="cuerpo">${listaHTML(ids,ilu,vacio,extraB)}</div>`)}
const abrirFavs=()=>pantallaLista('Me gustan',S.favs,'favoritos','Toca el corazón de las palabras que te gusten.');
function abrirListas(){abrir(`${tb('Mis listas')}<div class="cuerpo" id="lls">${htmlListas()}</div>`)}
function htmlListas(){return S.listas.filter(l=>l.id!=='repaso').map(l=>`<button class="card fila" data-a="lista" data-v="${esc(l.id)}" style="margin-bottom:14px">${il('listas')}<div><b>${esc(l.n)}</b><span>${l.ids.length} ${l.ids.length===1?'palabra':'palabras'}</span></div>${ic('sig','ch')}</button>`).join('')+`<form class="dos" data-f="nuevaLista" style="grid-template-columns:minmax(0,1fr) auto"><input class="inp" id="nl" placeholder="Nombre de la nueva lista" maxlength="40" autocomplete="off" aria-label="Nombre de la nueva lista"><button class="btn peq">Crear</button></form>`}
function abrirLista(id){const l=S.listas.find(x=>x.id===id);if(!l)return;pantallaLista(nomLista(l),l.ids,'listas','Esta lista está vacía. Añade palabras desde la ficha de cada palabra.',l.id==='repaso'?'':`<button class="btn peq sec" data-a="borrarLista" data-v="${esc(l.id)}">${ic('papelera')} Borrar</button>`)}
const abrirPropias=()=>pantallaLista('Mis palabras',S.propias.map(p=>p.id),'propias','Añade las palabras que oigas en el trabajo, en la calle o en clase.',`<button class="btn peq" data-a="nuevaPal">${ic('mas')} Añadir palabra</button>`);
function htmlVistas(){
 const g={};S.hist.forEach(([id,t])=>{const d=fecha(new Date(t)),k=d===hoy()?'Hoy':d===ayer()?'Ayer':'Antes';(g[k]=g[k]||[]).push(id)});
 return S.hist.length?['Hoy','Ayer','Antes'].filter(k=>g[k]).map(k=>`<h2 class="etq">${k}</h2>${g[k].map(id=>POR[id]).filter(Boolean).map(filaPal).join('')}`).join(''):`<div class="vacio">${il('historial','')}<p>Las palabras que veas al deslizar aparecerán aquí.</p></div>`;
}
function abrirHist(){abrir(`${tb('Vistas')}<div class="cuerpo">${htmlVistas()}</div>`)}
function abrirNueva(){
 abrir(`${tb('Nueva palabra')}<form class="cuerpo" data-f="propia">
 <div class="campo"><span>Tipo</span><div class="seg" id="tp">${[['der','der'],['die','die'],['das','das'],['v','verbo'],['a','adj.'],['e','otra']].map(([v,t],i)=>`<button type="button" data-a="tipoP" data-v="${v}" aria-pressed="${i===0}">${t}</button>`).join('')}</div></div>
 <label class="campo"><span>Palabra en alemán</span><input class="inp" id="pw" required maxlength="40" autocomplete="off" lang="de"></label>
 <label class="campo"><span>Qué significa</span><input class="inp" id="pe" required maxlength="80" autocomplete="off"></label>
 <label class="campo"><span>Plural o pasado (opcional)</span><input class="inp" id="px" maxlength="40" autocomplete="off" lang="de"></label>
 <label class="campo"><span>Una frase de ejemplo (opcional)</span><textarea class="inp" id="pj" maxlength="160" lang="de"></textarea></label>
 <label class="campo"><span>Traducción de la frase (opcional)</span><input class="inp" id="pjs" maxlength="160" autocomplete="off"></label>
 <button class="btn" style="margin-top:20px">Guardar palabra</button></form>`);
 setTimeout(()=>{const x=$('#pw');if(x)x.focus()},60);
}

// ===== Camino =====
const GLIFO={descubre:()=>ic('cartas'),significa:()=>'<b class="gl">?</b>',dice:()=>'<b class="gl">Aa</b>',articulo:()=>'<b class="gl">der</b>',hueco:()=>'<b class="gl">_ _</b>',escucha:()=>ic('alt'),plural:()=>'<b class="gl">2+</b>',repaso:()=>il('trofeo','gt')};
const capAbierto=ci=>ci===0||(S.camino[ci-1]||0)>=CAPITULOS[ci-1].j.length;
function actual(){for(let ci=0;ci<CAPITULOS.length;ci++){const h=S.camino[ci]||0;if(h<CAPITULOS[ci].j.length)return capAbierto(ci)?[ci,h]:null}return null}
function inicialJugador(){return playerInitial(S.perfil.nombre,S.cuenta?.correo)}
const ficha=lado=>`<span class="ficha ${lado}" aria-hidden="true"><b>${esc(inicialJugador())}</b><i></i></span>`;
const PASO=124;
function vCamino(cab){
 let h='<div class="camino" id="cam">'+cab;
 CAPITULOS.forEach((C,ci)=>{
  const hechos=S.camino[ci]||0,ab=capAbierto(ci),N=C.j.length,H=N*PASO+20;
  const xs=C.j.map((_,i)=>Math.round(Math.sin((ci*N+i)*.95)*78)),pts=xs.map((x,i)=>`${170+x},${i*PASO+41}`);
  h+=`<div class="cap-h"><small>Etapa ${ci+1}</small><h2>${C.t}</h2>${!ab?`<span class="chip">${ic('candado')} Termina la etapa ${ci}</span>`:hechos>=N?`<span class="chip">${ic('check')} Completada</span>`:`<span class="cap-p" style="--cc:var(--${CATS[C.cat].c})"><i><b style="width:${Math.round(hechos/N*100)}%"></b></i>${hechos} de ${N}</span>`}</div>`;
  h+=`<div class="ruta" style="height:${H}px;--cc:var(--${CATS[C.cat].c})"><div class="mapa">${topo(ci,H)}</div><svg class="linea" viewBox="0 0 340 ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="var(--ruta)" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round"/>${ab&&hechos>0?`<polyline points="${pts.slice(0,Math.min(hechos,N-1)+1).join(' ')}" fill="none" stroke="var(--cc)" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round"/>`:''}</svg>`;
  // Reserve room for the third label and the fourth player's marker on tight bends.
  const left=xs[2]+xs[3]>0,side=left?1:-1;
  const width=Math.min(132,188+side*xs[2]-54,188+side*xs[3]-72);
  h+=`<div class="deco" aria-hidden="true" style="top:${Math.round(H/2-70)}px;width:${width}px;${left?'left':'right'}:max(-18px,calc(50% - 50cqw))">${ilCat(C.cat)}</div>`;
  C.j.forEach((m,i)=>{const est=!ab?'cerrado':i<hechos?'hecho':i===hechos?'ahora':'cerrado',tr=i===N-1;
   // Keep the previous caption clear of the floating marker at its highest point.
   const beforePlayer=ab&&hechos===i+1&&!tr;
   const tight=beforePlayer&&Math.abs(xs[i]-xs[i+1])<(i===0?62:46);
   const caption=tight?(i===N-2?(xs[i+1]>xs[i]?'shift-left':'shift-right'):'close'):'';
   h+=`<div class="nodo ${est} ${tr?'trofeo':''}" style="left:${170+xs[i]}px;top:${i*PASO+(tr?2:8)}px;--ficha-left:${playerSide(xs,i)==='der'?(tr?74:58):-22}px">${est==='ahora'?ficha(playerSide(xs,i)):''}<button class="disco" data-a="nodo" data-v="${ci}|${i}" aria-label="${esc(MODOS[m].t)}${est==='cerrado'?', bloqueado':est==='hecho'?', hecho':est==='ahora'?', te toca':''}">${GLIFO[m]()}${est==='hecho'?`<span class="hecho-m">${ic('check')}</span>`:''}</button><span class="nom ${caption}" aria-hidden="true">${esc(MODOS[m].t)}</span></div>`});
  h+='</div>';
 });
 h+='</div>';
 const a=actual();
 if(a){const[ci,i]=a,m=CAPITULOS[ci].j[i];h+=`<div class="siguiente"><div><small>Etapa ${ci+1} · Juego ${i+1}</small><b>${MODOS[m].t}</b><span>${MODOS[m].d}</span></div><button class="btn peq" data-a="nodo" data-v="${ci}|${i}">Jugar</button></div>`}
 else h+=`<div class="siguiente"><div><small>Ruta completada</small><b>¡Enhorabuena!</b><span>Repite cualquier juego cuando quieras.</span></div></div>`;
 return h;
}
function jugarNodo(ci,i){
 const C=CAPITULOS[ci],m=C.j[i],ps=palabrasDe(C.cat);
 if(m==='descubre')return abrirTarjetas(ps,{titulo:C.t,cap:[ci,i],orden:1});
 nuevaPartida({modo:m==='repaso'?'mezcla':m,pool:ps,n:m==='repaso'?10:8,vidas:3,cap:[ci,i]});
}
function capCompleto(ci){
 const C=CAPITULOS[ci],sig=CAPITULOS[ci+1];
 abrirHoja(`${sello(C.cat)}<p class="mut" style="font-weight:600;font-size:14px">Etapa ${ci+1} completada</p><h3 style="margin-top:4px">${C.t}</h3><p class="mut" style="margin-top:8px">${palabrasDe(C.cat).length} palabras nuevas en tu mochila.${sig?' Lo siguiente: '+sig.t+'.':''}</p><button class="btn" data-a="cerrarHoja" style="margin-top:20px">Continuar</button>`,true);
}

// ===== Navegación versión B =====
const JUEGOS6=['significa','dice','articulo','hueco','escucha','plural'],RETO_C={reloj:'60 segundos',racha:'Hasta el primer fallo',cero:'15 sin fallar'};
function vJuegosB(){
 const P=S.perfil,rep=paraRepasar().length,fal=fallos().length;
 return `<div class="scr juegosV"><header class="cab"><h1>Juega</h1><span class="chip">${ic('llama')} ${racha()}</span></header>
 <button class="card rapida" data-a="modo" data-v="mezcla"><div><small>Partida rápida</small><b>Aleatorio</b><span>10 preguntas con modo aleatorio</span></div><span class="play">${ic('play')}</span></button>
 <div class="juegosB">${JUEGOS6.map(m=>`<button class="jb" data-a="modo" data-v="${m}" style="--c:var(--${m==='plural'?'sky':MODOS[m].c})">${il(MODOS[m].il)}<b>${MODOS[m].t}</b><small>${MODOS[m].d}</small></button>`).join('')}</div>
 <h2 class="etq">Retos</h2>
 <div class="retosB">${Object.entries(RETOS).map(([k,r])=>`<button class="card" data-a="reto" data-v="${k}">${il(r.il)}<b>${r.t}</b><small>${S.records[k]?'Récord: '+S.records[k]:RETO_C[k]||r.d}</small></button>`).join('')}</div>
 <h2 class="etq">Practica</h2>
 <div class="g2"><button class="card tile" data-a="tarjetas">${il('tarjetas')}<b>Tarjetas</b><small>${rep?rep+' por repasar':'Repasa a tu ritmo'}</small></button>
 <button class="card tile" data-a="fallos">${il('significa')}<b>Tus fallos</b><small>${fal?fal+(fal===1?' se te resiste':' se te resisten'):'Sin fallos todavía'}</small></button></div>
 <div class="grupo" style="margin-top:14px"><button class="aj" data-a="explorar">${il('basicos','mi')}<div><b>Juega con un tema</b><small>Vivienda, trabajo, salud…</small></div>${ic('sig')}</button>
 <button class="aj" data-a="test">${il('test','mi')}<div><b>${S.test?'Repetir el test de nivel':'Test de nivel'}</b><small>${S.test?'Tu nivel: '+P.nivel:'24 preguntas de A1 a C2'}</small></div>${ic('sig')}</button></div></div>`;
}
function vRutaB(){return vCamino(`<header class="cab"><h1>Tu ruta</h1><span class="chip">${ic('llama')} ${racha()}</span></header>`)}

// ===== Bolsillo: todo lo tuyo =====
function vBolsillo(){
 const L=S.listas.find(x=>x.id==='repaso')||{ids:[]};
 const B=[['guardadas','Guardadas',L.ids.length,'mochila'],['gustan','Me gustan',S.favs.length,'corazon'],['listas','Listas',S.listas.length-1,'lista'],['mias','Creadas',S.propias.length,'lapiz'],['vistas','Vistas',S.hist.length,'ojo']];
 let c='';
 if(subB==='guardadas')c=listaHTML(L.ids,'tarjetas','Toca «Guardar» en una palabra y la tendrás aquí para repasarla.');
 else if(subB==='gustan')c=listaHTML(S.favs,'favoritos','Toca el corazón de las palabras que te gusten.');
 else if(subB==='listas')c=`<p class="mut" style="margin:6px 2px 14px">Agrupa palabras a tu manera: «Trabajo», «Médico», «Examen»…</p><div id="lls">${htmlListas()}</div>`;
 else if(subB==='mias')c=listaHTML(S.propias.map(p=>p.id),'propias','Añade las palabras que oigas en el trabajo, en la calle o en clase.',`<button class="btn peq" data-a="nuevaPal">${ic('mas')} Añadir palabra</button>`);
 else c=htmlVistas();
 return `<div class="scr"><header class="cab consub"><h1>Tu mochila</h1><button class="rb" data-a="buscar" aria-label="Buscar palabras">${ic('lupa')}</button>
 <div class="pestas" role="tablist" aria-label="Apartados de tu mochila">${B.map(([k,t,n,i])=>`<button id="mochila-${k}" role="tab" aria-selected="${subB===k}" tabindex="${subB===k?0:-1}" aria-controls="mochila-panel" data-a="subB" data-v="${k}"><span class="pi">${ic(i)}${n?`<i>${n>99?'99+':n}</i>`:''}</span><span class="pt">${t}</span></button>`).join('')}</div></header>
 <div class="bols" id="mochila-panel" role="tabpanel" aria-labelledby="mochila-${subB}" tabindex="0">${c}</div></div>`;
}
function irBolsillo(s){subB=s;if(tab==='bolsillo'&&!capa.lastElementChild)return pintar();A.tab('bolsillo')}

// ===== Juego (todos los modos usan el mismo motor) =====
let Q=null;
const MEZCLA=['significa','dice','articulo','hueco','plural','escucha'];
function apto(m,p){if(m==='articulo')return esSust(p);if(m==='plural')return esSust(p)&&!!p.ex&&p.ex!=='='&&p.ex!=='—';if(m==='hueco')return/\*[^*]+\*/.test(p.ej||'');if(m==='escucha')return TTS&&p.cat!=='suizo';return true}
function falsosPlurales(p){
 const b=p.w,um=s=>s.replace(/(au|a|o|u)(?=[^aeiouäöü]*$)/,x=>({au:'äu',a:'ä',o:'ö',u:'ü'}[x]));
 const c=new Set([b,b+'e',b+'en',b+'n',b+'er',b+'s',um(b)+'e',um(b)+'er',um(b)].map(x=>x.replace(/ee$/,'e').replace(/enn$/,'en')));
 c.delete(p.ex);return mezclar([...c]).slice(0,2).map(x=>'die '+x);
}
function preguntar(){
 let m=Q.modo;
 if(m==='mezcla')m=elegir(MEZCLA.filter(x=>Q.pool.some(p=>apto(x,p))));
 if(m==='escucha'&&!TTS)m='significa';
 let cand=Q.pool.filter(p=>apto(m,p));if(!cand.length){m='significa';cand=Q.pool}
 let p;
 cand=cand.filter(p=>p.tipo!=='d'); if(!cand.length)cand=PAL.filter(p=>p.tipo==='e'); if(Q.orden)p=Q.orden[Q.i];
 else{let lib=cand.filter(x=>!Q.usadas.includes(x.id));if(!lib.length){Q.usadas=Q.p?[Q.p.w.id]:[];lib=cand.filter(x=>!Q.usadas.includes(x.id));if(!lib.length)lib=cand}p=elegir(lib);Q.usadas.push(p.id)}
 const base=[...Q.pool,...PAL],q={modo:m,w:p,ops:[],ok:''};
 const tres=(bien,fn,fil)=>{const vis=new Set([norm(bien)]),out=[];for(const x of mezclar(base.filter(fil))){const t=fn(x);if(!t||vis.has(norm(t)))continue;vis.add(norm(t));out.push(t);if(out.length===2)break}return mezclar([bien,...out])};
 const clase=x=>x.id!==p.id&&(esSust(p)?esSust(x):x.tipo===p.tipo);
 if(m==='significa'){q.main=lema(p);q.de=1;q.ok=p.es;q.ops=tres(p.es,x=>x.es,clase)}
 else if(m==='dice'){q.main=p.es;q.ok=lema(p);q.opsDe=1;q.ops=tres(q.ok,lema,clase)}
 else if(m==='articulo'){q.main=p.w;q.de=1;q.sub=p.es;q.ok=p.tipo;q.ops=['der','die','das'];q.art=1}
 else if(m==='hueco'){q.frase=ejHueco(p);q.sub=p.ejEs;q.ok=forma(p);q.opsDe=1;q.ops=tres(q.ok,forma,x=>x.id!==p.id&&(x.tipo===p.tipo||esSust(x)&&esSust(p)))}
 else if(m==='escucha'){q.ok=lema(p);q.opsDe=1;q.ops=tres(q.ok,lema,clase)}
 else if(m==='plural'){q.main=lema(p);q.de=1;q.sub='¿Cómo es en plural?';q.ok='die '+p.ex;q.opsDe=1;q.ops=mezclar([q.ok,...falsosPlurales(p)])}
 return q;
}
function nuevaPartida(o){
 const pool=(o.pool||[]).filter(Boolean);if(!pool.length)return aviso('No hay palabras para jugar todavía');
 pararQuiz();
 Q={...o,cfg:o,pool,i:0,ok:0,vidas:o.vidas??3,max:o.vidas??3,fallos:[],usadas:[],res:[],seg:o.reto==='reloj'?60:0,resp:0,fin:0,p:null};
 if(Q.orden)Q.n=Q.orden.length;
 const d=abrir('<div class="quiz" id="quiz"></div>','arriba');d._alCerrar=pararQuiz;
 if(Q.reto==='reloj')Q.tim=setInterval(tic,1000);
 siguiente();
}
function pararQuiz(){pronunciation.cancel();if(Q&&Q.tim)clearInterval(Q.tim);clearTimeout(tVista);if(TTS)try{speechSynthesis.cancel()}catch(e){}Q=null}
const fmtSeg=s=>Math.floor(s/60)+':'+f2(Math.max(0,s)%60);
function tic(){if(!Q)return;Q.seg--;const s=$('#seg');if(s)s.lastChild.textContent=' '+fmtSeg(Q.seg);const b=$('#quiz .pbar b');if(b)b.style.width=(Q.seg/60*100)+'%';if(Q.seg<=0){clearInterval(Q.tim);fin()}}
function terminada(){if(Q.test)return Q.i>=Q.n;if(Q.vidas<=0)return true;if(Q.reto==='reloj')return Q.seg<=0;if(Q.reto==='racha')return!!Q.fallo;return Q.i>=Q.n}
function siguiente(){if(!Q)return;if(terminada())return fin();Q.p=preguntar();Q.resp=0;pintaQuiz();if(Q.p.modo==='escucha')setTimeout(()=>Q&&decir(completa(Q.p.w)),300)}
function vidasHTML(){return Array.from({length:Q.max},(_,k)=>ic('corazon',k<Q.vidas?'v':'x')).join('')}
function pintaQuiz(){
 const q=Q.p,el=$('#quiz');if(!el)return;const M=MODOS[q.modo];
 const tot=Q.reto==='reloj'||Q.reto==='racha'?0:Q.n;
 const prog=tot?Q.i/tot*100:Q.reto==='reloj'?Q.seg/60*100:Math.min(100,Q.ok*5);
 let der='';
 if(Q.reto==='reloj')der=`<span class="pill" id="seg">${ic('reloj')} ${fmtSeg(Q.seg)}</span>`;
 else if(Q.reto==='racha')der=`<span class="pill">${ic('llama')} ${Q.ok}</span>`;
 else if(!Q.test)der=`<span class="pill vidas" aria-label="${Q.vidas} vidas">${vidasHTML()}</span>`;
 let pr;
 if(q.modo==='escucha')pr=`<button class="rb" data-a="oir" aria-label="Escuchar otra vez">${ic('alt')}</button><span class="sub">Toca para escucharla otra vez</span>`;
 else if(q.frase)pr=`<p class="q frase" lang="de">${q.frase}</p>${S.aj.trad&&q.sub?`<span class="sub">${esc(q.sub)}</span>`:''}`;
 else pr=`<p class="q" ${q.de?'lang="de"':''}>${q.de&&!q.art?lemaHTML(q.w):esc(q.main)}</p>${q.sub?`<span class="sub">${esc(q.sub)}</span>`:''}`;
 const dos=!q.art&&q.ops.length===4&&q.ops.every(o=>String(o).length<=18);
 el.innerHTML=`<div class="qtop"><button class="rb" data-a="cerrar" aria-label="Salir del juego">${ic('x')}</button><div class="pbar"><b style="width:${prog}%"></b></div>${tot?`<span class="cnt">${Math.min(Q.i+1,tot)}/${tot}</span>`:''}${der}</div>
 <span class="modo">${Q.test?'Test de nivel':M.t}</span>
 <div class="prompt">${pr}</div>
 <div class="ops ${q.art?'tres':dos?'dos':''}">${q.ops.map((o,k)=>`<button class="op ${q.art?o:''}" data-a="resp" data-v="${k}" ${q.opsDe||q.art?'lang="de"':''}>${q.lemmas?.has(o)?lemaHTML(q.lemmas.get(o)):esc(o)}</button>`).join('')}</div>`;
}
function responder(k){
 if(!Q||Q.resp||Q.fin)return;const q=Q.p,bien=q.ops[k]===q.ok;Q.resp=1;
 document.querySelectorAll('#quiz .op').forEach((b,j)=>{if(q.ops[j]===q.ok){b.classList.add('ok');b.insertAdjacentHTML('afterbegin',ic('check'))}else if(j===k){b.classList.add('ko');b.insertAdjacentHTML('afterbegin',ic('x'))}else b.classList.add('off')});
 const h=$('#quiz .hueco');if(h){h.textContent=q.ok;h.style.borderBottomColor='var(--ok)'}
 const w=ws(q.w.id);S.stats.r++;Q.res.push(bien);
 if(bien){Q.ok++;S.stats.ok++;w.ok++;recordCorrect(w,q);w.c=Math.min(5,w.c+1)}
 else{w.ko++;w.c=0;Q.fallos.push(q.w.id);if(Q.reto==='racha')Q.fallo=1;else if(Q.reto!=='reloj'&&!Q.test)Q.vidas--}
 persistence.answer(q.w.id,bien); guardar();Q.i++;
 const v=$('#quiz .vidas');if(v)v.innerHTML=vidasHTML();
 if(Q.reto==='reloj'||Q.test||(Q.reto==='racha'&&bien)){aviso(bien?'Correcto: '+q.ok:'La respuesta era: '+q.ok); const game=Q;setTimeout(()=>{if(Q===game&&!game.fin)siguiente()},bien?450:900);return}
 feedback(bien);
}
function feedback(bien){
 const q=Q.p,p=q.w,el=$('#quiz');
 el.insertAdjacentHTML('beforeend',`<div class="fb ${bien?'':'mal'}" role="status"><div class="r"><i>${ic(bien?'check':'x')}</i>${bien?elegir(['¡Correcto!','¡Muy bien!','¡Eso es!','¡Genial!']):'Casi. La buena era esta:'}</div>
 <div class="pw" lang="de">${lemaHTML(p)}<button class="rb" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(completa(p))}">${ic('alt')}</button></div>
 <p><b>Significa:</b> ${esc(p.es)}${q.modo==='plural'?` · <b>Plural:</b> <span lang="de">die ${esc(p.ex)}</span>`:''}${p.ej?`<br><span class="mut" lang="de">${ejHTML(p)}</span>`:''}</p>
 <button class="btn" data-a="sigQ">${terminada()?'Ver resultado':'Siguiente'}</button></div>`);
 const b=$('#quiz .fb .btn');if(b)b.focus({preventScroll:true});
}
function fin(){
 if(!Q||Q.fin)return;Q.fin=1;clearInterval(Q.tim);const el=$('#quiz');if(!el)return;
 if(Q.test)return finTest();
 const tot=Q.res.length,pc=tot?Math.round(Q.ok/tot*100):0,sin=Q.vidas<=0;
 let tit=pc===100&&tot?'¡Perfecto!':pc>=70?'¡Muy bien!':'¡Buen trabajo!',sub=Q.cap?'Juego completado':'Has terminado la ronda',ilu='trofeo';
 if(Q.reto){const prev=S.records[Q.reto]||0;if(Q.ok>prev){S.records[Q.reto]=Q.ok;sub='¡Nuevo récord!'}else sub=RETOS[Q.reto].t+': '+Q.ok+(Q.ok===1?' acierto':' aciertos');ilu=RETOS[Q.reto].il}
 if(sin&&!Q.reto){tit='Te has quedado sin vidas';sub='No pasa nada: cada fallo es una palabra que ya conoces un poco más.';ilu='cero'}else if(Q.reto&&(sin||Q.fallo))tit='Fin del reto';
 let capFin='';
 if(Q.cap&&!sin){const[ci,i]=Q.cap;if((S.camino[ci]||0)<=i){S.camino[ci]=i+1;if(i+1>=CAPITULOS[ci].j.length)capFin=ci}}
 guardar();
 const fall=[...new Set(Q.fallos)].map(id=>POR[id]).filter(Boolean);
 el.innerHTML=`<div class="fin">${il(ilu)}<h1>${tit}</h1><p class="mut">${sub}</p>
 <div class="cifras"><div><b>${Q.ok}</b><span>aciertos</span></div><div><b>${pc}%</b><span>precisión</span></div><div><b>${Q.reto?(S.records[Q.reto]||0):racha()}</b><span>${Q.reto?'récord':'días de racha'}</span></div></div>
 ${fall.length?`<div class="fallos"><h2 class="etq" style="margin-top:0">Para repasar</h2>${fall.map(filaPal).join('')}</div>`:''}
 <div style="margin-top:auto;display:grid;gap:12px">${sin||!Q.cap?`<button class="btn" data-a="otra">${sin?'Reintentar':'Otra ronda'}</button>`:''}<button class="btn ${sin||!Q.cap?'sec':''}" data-a="finQ" data-v="${capFin}">${Q.cap&&!sin?'Continuar':'Terminar'}</button></div></div>`;
}
const DESC_NIVEL=LEVEL_DESCRIPTIONS;
function abrirTest(){
 const orden=buildLevelTest(PAL);
 nuevaPartida({modo:'significa',pool:orden,orden,vidas:99,test:1});
}
function finTest(){
 const r=Q.res,cuenta=(a,b)=>r.slice(a,b).filter(Boolean).length;
 const n=levelFromAnswers(r);
 Q.nivel=n;
 $('#quiz').innerHTML=`<div class="fin">${IL[n==='A0'?'A1':n]?il(n==='A0'?'test':n):il('test')}<h1>Tu nivel: ${n}</h1><p class="mut">${DESC_NIVEL[n]}</p><p class="peque">Resultado orientativo de vocabulario. No evalúa todas las destrezas del idioma.</p>
 <div class="grupo" style="text-align:left;margin-top:24px">${LEVELS.map((t,i)=>[t,cuenta(i*4,i*4+4)]).map(([t,c])=>`<div class="aj"><b style="width:44px">${t}</b><div><div class="pbar" style="margin:0"><b style="width:${c/4*100}%"></b></div></div><span class="mut">${c}/4</span></div>`).join('')}</div>
 <div style="margin-top:auto;display:grid;gap:12px"><button class="btn" data-a="guardarNivel">Guardar mi nivel</button><button class="btn sec" data-a="otra">Repetir el test</button></div></div>`;
}

// ===== Tarjetas =====
let T=null;
function abrirTarjetas(ps,o={}){
 ps=(ps||[]).filter(Boolean);if(!ps.length)return aviso('Todavía no hay palabras para repasar');
 T={ps:o.orden?ps.slice(0,20):mezclar(ps).slice(0,20),i:0,sabe:0,otra:[],o};
 abrir('<div class="quiz" id="tarj"></div>','arriba');pintaTarj();
}
function pintaTarj(){
 const el=$('#tarj');if(!el)return;if(T.i>=T.ps.length)return finTarj();const p=T.ps[T.i];
 el.innerHTML=`<div class="qtop"><button class="rb" data-a="cerrar" aria-label="Salir">${ic('x')}</button><div class="pbar"><b style="width:${T.i/T.ps.length*100}%"></b></div><span class="cnt">${T.i+1}/${T.ps.length}</span></div>
 <span class="modo">${esc(T.o.titulo||'Tarjetas')}</span>
 <div class="flash" style="--mc:var(--${(CATS[p.cat]||{}).c||'blu'})"><div class="cara" data-a="girar" role="button" tabindex="0" aria-label="Dar la vuelta a la tarjeta">
  <div class="lado"><p class="w" lang="de">${renderTitle(p,S.aj.color)}</p>${p.ipa?`<small>[${esc(p.ipa)}]</small>`:''}<button class="rb" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(completa(p))}">${ic('alt')}</button><small>Toca la tarjeta para ver qué significa</small></div>
  <div class="lado atras"><p class="w" style="font-size:30px">${esc(p.es)}</p>${extra(p)?`<small lang="de">${esc(extra(p))}</small>`:''}${p.ej?`<p lang="de" style="margin:12px 0 0">${ejHTML(p)}</p><small>${esc(p.ejEs)}</small>`:''}</div></div></div>
 <div class="dos" style="margin-top:0"><button class="btn sec" data-a="tarjNo">Otra vez</button><button class="btn" data-a="tarjSi">Me la sé</button></div>`;
}
function finTarj(){
 let capFin='';if(T.o.cap){const[ci,i]=T.o.cap;if((S.camino[ci]||0)<=i){S.camino[ci]=i+1;if(i+1>=CAPITULOS[ci].j.length)capFin=ci}}guardar();
 $('#tarj').innerHTML=`<div class="fin">${il('tarjetas')}<h1>¡Mazo terminado!</h1><p class="mut">${T.o.cap?'Ya conoces las palabras de esta etapa.':'Has repasado '+T.ps.length+' palabras.'}</p>
 <div class="cifras"><div><b>${T.sabe}</b><span>me las sé</span></div><div><b>${T.otra.length}</b><span>otra vez</span></div><div><b>${aprendidas()}</b><span>aprendidas</span></div></div>
 <div style="margin-top:auto;display:grid;gap:12px">${T.otra.length?`<button class="btn" data-a="tarjOtra">Repasar las ${T.otra.length} que faltan</button>`:''}<button class="btn ${T.otra.length?'sec':''}" data-a="finQ" data-v="${capFin}">${T.o.cap?'Continuar':'Terminar'}</button></div></div>`;
}

// ===== Perfil y ajustes =====
const logoCompartir='<img src="/marca/diccio-icono.svg" width="56" height="56" alt="">';
function hCompartir(){
 abrirHoja(`<div class="comp-h">${logoCompartir}<div><h3>Comparte Diccio</h3><span>${new URL(invite.url).hostname}</span></div></div>
 <p class="mut" style="margin:10px 0 0">Invita a quien también esté aprendiendo alemán. Es gratis.</p>
 <div class="comp-g">
 <a class="comp-b" tabindex="0" href="${esc(whatsappUrl)}" target="_blank" rel="noopener noreferrer"><i class="wa">${ic('chat')}</i><span>WhatsApp</span></a>
 <button class="comp-b" data-a="copiarApp"><i>${ic('enlace')}</i><span>Copiar enlace</span></button>
 <a class="comp-b" tabindex="0" href="${esc(emailUrl)}"><i>${ic('correo')}</i><span>Correo</span></a>
 ${typeof navigator.share==='function'?`<button class="comp-b" data-a="compartirMas"><i>${ic('mas3')}</i><span>Más</span></button>`:''}</div>`);
}
function vYo(){
 const P=S.perfil,nom=P.nombre||'',tot=S.stats.r,pc=tot?Math.round(S.stats.ok/tot*100):0,r=racha();
 const fila=(i,t,d,a)=>`<button class="aj" data-a="${a}">${il(i,'mi')}<div><b>${t}</b>${d?`<small>${d}</small>`:''}</div>${ic('sig')}</button>`;
 return `<div class="scr"><header class="cab"><h1>${nom?'Hola, '+esc(nom):'Tu espacio'}</h1><button class="rb" data-a="compartirApp" aria-label="Compartir Diccio">${ic('compartir')}</button><button class="rb" data-a="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></header>
 ${S.cuenta?'':`<div class="card cuentac"><div><b>Guarda tu progreso</b><span>Con una cuenta no pierdes tus palabras ni tu racha, y las tienes en todos tus dispositivos.</span></div><div class="dos"><button class="btn lat" data-a="crearCuenta">Crear cuenta</button><button class="btn sec" data-a="entrarCuenta">Entrar</button></div></div>`}
 <div class="card hoyc"><div class="fila1"><div><small>Tu semana</small><b>${ic('llama')} ${r} ${r===1?'día seguido':'días seguidos'}</b></div>${anillo()}</div>${semana()}</div>
 <div class="stats"><div><b>${vistas()}</b><span>vistas</span></div><div><b>${aprendidas()}</b><span>aprendidas</span></div><div><b>${pc}%</b><span>aciertos</span></div></div>
 <h2 class="etq">Tú y los demás</h2><div class="card cmp" id="cmp">${htmlCompara()}</div>
 <h2 class="etq">Tu alemán</h2><div class="grupo">
 ${fila('test','Nivel '+P.nivel,LEVEL_NAMES[P.nivel]||'Principiante','eligeNivel')}
 ${fila('tarjetas',P.dia+' palabras al día','Tu objetivo diario','ajDia')}
 ${fila('temasSigues','Temas de tus palabras',etiquetaTemas(),'seguir')}</div>
 ${S.plus?'':bannerPlus('Diccio Plus','Todos los temas, fondos y estilos, sin límites.')}
 <h2 class="etq">Tu Diccio</h2><div class="grupo">
 ${S.cuenta?`<button class="aj" data-a="miCuenta"><span class="avatar mini">${esc(S.cuenta.correo.charAt(0).toUpperCase())}</span><div><b>Mi cuenta</b><small>${esc(S.cuenta.correo)}</small></div>${ic('sig')}</button>`:''}
 ${fila('fondos','Fondo de las palabras',(FONDOS.find(f=>f.id===P.fondo)||FONDOS[0]).t,'fondos')}
 ${fila('estilos','Tema y letra',(S.aj.tema==='dia'?'Día':'Noche')+' · '+(ESTILOS.find(e=>e.id===S.aj.estilo)||ESTILOS[0]).t,'estilos')}
 ${fila('recordatorios','Notificaciones',txtNoti(P.aviso),'avisos')}
 ${fila('instalar','Instalar en el móvil','Ábrela como una app','instalar')}</div>
 <div class="card compc"><span class="compc-logo">${logoCompartir}</span><div><b>Comparte Diccio</b><span>Invita a quien también esté aprendiendo alemán.</span></div><button class="btn lat peq" data-a="compartirApp">${ic('compartir')}Compartir</button></div>
 <div class="pie-latido"><img src="${CORAZON}" alt=""><span>Diccio es una herramienta de latido.ch</span></div></div>`;
}
function abrirAjustes(){abrir(`${tb('Ajustes')}<div class="cuerpo" id="aj">${htmlAjustes()}</div>`)}
function repAj(){const a=$('#aj');if(a)a.innerHTML=htmlAjustes()}
function htmlAjustes(){
 const P=S.perfil,J=S.aj,sw=(k,t,d)=>`<button class="aj" role="switch" aria-checked="${!!J[k]}" data-a="sw" data-v="${k}"><div><b>${t}</b>${d?`<small>${d}</small>`:''}</div><span class="sw"></span></button>`;
 return `<h2 class="etq" style="margin-top:8px">Tu cuenta</h2><div class="grupo">${S.cuenta?`<button class="aj" data-a="miCuenta"><div><b>Mi cuenta</b><small>${esc(S.cuenta.correo)}</small></div>${ic('sig')}</button><button class="aj" data-a="accSalir"><div><b>Cerrar sesión</b></div>${ic('salir')}</button>`:`<button class="aj" data-a="crearCuenta"><div><b>Crear cuenta o entrar</b><small>Con Google, con tu cuenta de Latido o con tu correo</small></div>${ic('sig')}</button>`}</div>
 <h2 class="etq">Tu perfil</h2><div class="grupo">
 <label class="aj"><div><b>Nombre</b></div><input class="inp" id="ajn" value="${esc(P.nombre)}" maxlength="30" autocomplete="given-name" style="max-width:58%;min-height:44px"></label>
 <div class="aj apilado"><b>Nivel y dificultad</b><div class="seg niveles">${['A0',...LEVELS].map(n=>`<button data-a="ajNivel" data-v="${n}" aria-pressed="${P.nivel===n}">${n}</button>`).join('')}</div></div>
 <div class="aj apilado"><b>Palabras al día</b><div class="seg">${[3,5,10,15].map(n=>`<button data-a="ajDiaN" data-v="${n}" aria-pressed="${P.dia===n}">${n}</button>`).join('')}</div></div></div>
 <h2 class="etq">Aprendizaje</h2><div class="grupo">
 <button class="aj" role="switch" aria-checked="${P.suizo!=='no'}" data-a="swSuizo"><div><b>Suizo alemán</b><small>Incluye palabras en dialecto</small></div><span class="sw"></span></button>
 ${sw('trad','Traducir los ejemplos','Muestra cada frase también en español')}
 ${sw('color','Artículos en color','der en azul, die en rojo, das en verde')}
 ${sw('auto','Pronunciar al deslizar','Oyes cada palabra al llegar a ella')}
 <div class="aj apilado"><b>Velocidad de la voz</b><div class="seg">${[[.75,'Lenta'],[.9,'Normal'],[1.05,'Rápida']].map(([v,t])=>`<button data-a="ajVel" data-v="${v}" aria-pressed="${J.vel==v}">${t}</button>`).join('')}</div></div></div>
 <h2 class="etq">Apariencia</h2><div class="grupo">
 <button class="aj" data-a="estilos"><div><b>Tema y letra</b><small>${J.tema==='dia'?'Día':'Noche'} · ${(ESTILOS.find(e=>e.id===J.estilo)||ESTILOS[0]).t}</small></div>${ic('sig')}</button>
 <button class="aj" data-a="fondos"><div><b>Fondo de las palabras</b><small>${(FONDOS.find(f=>f.id===P.fondo)||FONDOS[0]).t}</small></div>${ic('sig')}</button></div>
 <h2 class="etq">Tus datos</h2><div class="grupo">
 <button class="aj" data-a="repetirOnb"><div><b>Ver otra vez la bienvenida</b></div>${ic('sig')}</button>
 <button class="aj peligro" data-a="borrar"><div><b>Borrar mi progreso</b><small>Tu progreso se guarda solo en este navegador</small></div></button></div>
 <div class="pie-latido"><img src="${CORAZON}" alt=""><span>Diccio es una herramienta de latido.ch<br>Diccio de latido.ch · 0.1</span></div>`;
}
function abrirEstilos(){abrir(`${tb('Estilos')}<div class="cuerpo" id="est">${htmlEstilos()}</div>`)}
function htmlEstilos(){
 const J=S.aj;
 return `<h2 class="etq" style="margin-top:8px">Tema</h2><div class="g2">${[['dia','Día','#F4F6FB','#1D2230'],['noche','Noche','#131722','#F2F3F7']].map(([v,t,bg,c])=>`<button class="card estilo" data-a="tema" data-v="${v}" aria-pressed="${J.tema===v}" style="flex-direction:column;align-items:stretch;margin:0"><span class="mue" style="width:100%;height:90px;background:${bg};color:${c};border:2px solid var(--line)">Aa</span><b style="text-align:center">${t}</b></button>`).join('')}</div>
 <h2 class="etq">Letra de las palabras</h2>${ESTILOS.map(e=>{const lk=!contentAvailable(e,S.plus);return `<button class="card estilo" data-a="${lk?'plus':'estilo'}" data-v="${e.id}" aria-pressed="${J.estilo===e.id}"><span class="mue" style="font-family:${e.f};${e.id==='mano'?'font-size:38px':''}" lang="de">Wort</span><div style="flex:1"><b>${e.t}</b><small class="mut" style="display:block" lang="de">die Wohnung · der Zug</small></div>${lk?ic('candado'):J.estilo===e.id?ic('check'):''}</button>`}).join('')}`;
}
function abrirFondos(){abrir(`${tb('Fondos')}<div class="cuerpo"><p class="mut" style="margin-top:0">El paisaje que ves detrás de cada palabra.</p><div class="fondos" id="fds">${htmlFondos()}</div></div>`)}
function htmlFondos(){return FONDOS.map(f=>{const lk=!contentAvailable(f,S.plus);return `<button class="fnd" data-a="${lk?'plus':'fondo'}" data-v="${f.id}" aria-pressed="${S.perfil.fondo===f.id}">${escena(f.id)}${lk?`<span class="lock">${ic('candado')}</span>`:''}<span>${f.t}</span></button>`}).join('')}
function abrirSeguir(){abrir(`${tb('Temas que sigues')}<div class="cuerpo"><p class="mut" style="margin-top:0">Tu feed de palabras sale de estos temas.</p>${filaTodos('seguir')}<div class="grupo" id="sgs">${htmlSeguir()}</div></div>`)}
function htmlSeguir(){return SECCIONES.flatMap(s=>s.cats).filter(c=>!/^[ABC][12]$/.test(c)).map(c=>{const lk=!libre(c);return `<button class="aj" ${lk?'':`role="switch" aria-checked="${S.seguir.includes(c)}"`} data-a="${lk?'plus':'swSeguir'}" data-v="${c}">${il(IL[c]?c:'basicos','mi')}<div><b>${CATS[c].t}</b><small>${palabrasDe(c).length} palabras${lk?' · Plus':''}</small></div>${lk?ic('candado'):'<span class="sw"></span>'}</button>`}).join('')}
// ===== notificaciones: palabras en el móvil (hasta 5 al día) y el recordatorio de la racha =====
const DIAS_ES=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MESES_ES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function palNoti(previousId,profile){
 return chooseNotification(PAL,profile?{perfil:profile,w:S.w}:S,previousId);
}
const notiHTML=p=>`<div class="noti"><span class="noti-ic"><img src="/marca/diccio-icono.svg" alt=""></span><div><small><b>Diccio</b> · ahora</small><strong lang="de">${esc(lema(p))}</strong><span>${esc(p.es)}</span></div></div>`;
let NOTI_P=null,ONB_P=null;
function htmlBloqueo(){const f=FONDOS.find(x=>x.id===S.perfil.fondo)||FONDOS[0],d=new Date(),p=NOTI_P||(NOTI_P=palNoti());
 return `<div class="bloqueo ${f.claro?'claro':''}" aria-label="Así se verá en tu móvil"><div class="bgw">${escena(f.id)}</div><div class="bl-h" aria-hidden="true"><b>${formatTime(d.getHours()*60+d.getMinutes())}</b><span>${DIAS_ES[d.getDay()]} ${d.getDate()} de ${MESES_ES[d.getMonth()]}</span></div><button class="bl-n" data-a="otraNoti" aria-label="Ejemplo: ${esc(lema(p))}, ${esc(p.es)}. Toca para ver otra palabra">${notiHTML(p)}</button></div>`}
function abrirAvisos(){NOTI_P=null;abrir(`${tb('Notificaciones')}<div class="cuerpo" id="avs">${htmlAvisos()}</div>`,'notifications')}

function updateClock(){
 const clock=$('#avs .bl-h');if(!clock)return;
 const d=new Date(),time=formatTime(d.getHours()*60+d.getMinutes());
 if(clock.firstElementChild.textContent!==time){
  clock.firstElementChild.textContent=time;
  clock.lastElementChild.textContent=`${DIAS_ES[d.getDay()]} ${d.getDate()} de ${MESES_ES[d.getMonth()]}`;
 }
}
setInterval(updateClock,10000);
document.addEventListener('visibilitychange',updateClock);
function repAv(){
 const e=$('#avs');if(!e)return;
 const active=document.activeElement.dataset,scroll=e.scrollTop;
 e.innerHTML=htmlAvisos();e.scrollTop=scroll;
 if(active.a)[...e.querySelectorAll('button')].find(b=>b.dataset.a===active.a&&b.dataset.v===active.v)?.focus({preventScroll:true});
}
function timeChange(input){
 const key={avDesde:'desde',avHasta:'hasta',avh:'hora'}[input.id];
 if(!key)return;
 const a=S.perfil.aviso;
 if(!input.value){input.value=a[key];return}
 a[key]=input.value;
 if(a.hasta<a.desde){
  if(key==='hasta')$('#avDesde').value=a.desde=a.hasta;
  else $('#avHasta').value=a.hasta=a.desde;
 }
 const hours=$('#avs .horas span');
 if(hours)hours.textContent=(a.pal===1?'Llegará a las ':'Llegarán a las ')+notificationTimes(a).join(' · ');
 guardar();
}
function htmlAvisos(){const A=S.perfil.aviso,hs=notificationTimes(A),hora=(id,v)=>`<input class="inp" type="time" id="${id}" value="${esc(v)}" style="max-width:150px;min-height:44px">`;
 return `${htmlBloqueo()}
 <h2 class="etq">Palabras en tu móvil</h2><div class="grupo">
 <button class="aj" role="switch" aria-checked="${!!A.npal}" data-a="swPal"><div><b>Recibir palabras</b><small>Cada una con su significado</small></div><span class="sw"></span></button>
 ${A.npal?`<div class="aj apilado"><b>¿Cuántas al día?</b><div class="seg cuantas">${[1,2,3,4,5].map(n=>`<button data-a="avPal" data-v="${n}" aria-pressed="${A.pal===n}" aria-label="${n} ${n===1?'palabra':'palabras'} al día">${n}</button>`).join('')}</div></div>
 <label class="aj"><div><b>Desde</b></div>${hora('avDesde',A.desde)}</label>
 <label class="aj"><div><b>Hasta</b></div>${hora('avHasta',A.hasta)}</label>
 <div class="aj apilado"><b>¿Qué palabras?</b><div class="seg">${[['mix','Las dos'],['nuevas','Nuevas'],['repaso','Repaso']].map(([v,t])=>`<button data-a="avQue" data-v="${v}" aria-pressed="${A.que===v}">${t}</button>`).join('')}</div></div>`:''}</div>
 ${A.npal?`<p class="horas">${ic('reloj')}<span>${A.pal===1?'Llegará a las ':'Llegarán a las '}${hs.join(' · ')}</span></p>`:''}
 <button class="btn suave" data-a="probarNoti">${ic('campana')}Probar una notificación</button>
 <h2 class="etq">Tu racha</h2><div class="grupo">
 <button class="aj" role="switch" aria-checked="${!!A.on}" data-a="swAviso"><div><b>Recordatorio diario</b><small>Solo si ese día aún no has jugado</small></div><span class="sw"></span></button>
 ${A.on?`<label class="aj"><div><b>Hora</b></div>${hora('avh',A.hora)}</label><div class="aj apilado"><b>Días</b><div class="dias">${['L','M','X','J','V','S','D'].map((d,i)=>`<button data-a="avDia" data-v="${i}" aria-pressed="${A.dias.includes(i)}" aria-label="${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][i]}">${d}</button>`).join('')}</div></div>`:''}</div>
 <p class="peque">De momento solo verás la prueba dentro de Diccio.</p>
 ${installationPlatform().ios&&!installationState().installed?'<button class="install-link" data-a="instalar">Cómo instalar Diccio en tu iPhone</button>':''}
 <p class="peque">Las notificaciones llegan cuando instalas Diccio en tu móvil (en iPhone, con iOS 16.4 o posterior). Nunca más de 5 palabras al día.</p>`}

function quitarNoti(){
 clearTimeout(lanzarNoti.t);
 const b=$('#notiban');
 if(b&&document.activeElement===b)$('#avs [data-a=probarNoti]')?.focus({preventScroll:true});
 b?.remove();
}
function lanzarNoti(){
 quitarNoti();
 const p=NOTI_P||palNoti(),b=document.createElement('button');
 b.id='notiban';
 b.dataset.a='notiAbrir';b.dataset.v=p.id;b.setAttribute('aria-label','Notificación de Diccio: '+lema(p)+', '+p.es+'. Abrir la ficha');b.innerHTML=notiHTML(p);

 $('#avs [data-a=probarNoti]').after(b);
 void b.offsetWidth;b.classList.add('on');b.focus({preventScroll:true});
 lanzarNoti.t=setTimeout(quitarNoti,5000);
}
const txtNoti=A=>A.npal?`${A.pal} ${A.pal===1?'palabra':'palabras'} al día · ${A.desde}–${A.hasta}`:A.on?'Solo el recordatorio diario':'Desactivadas';


let CMP='todos';
const CMP_G=['todos',...JUEGOS6];
function htmlCompara(){
 const g=CMP,n=correctCount(S.w,g),stats=comparison(n,obtenerReparto(g));
 const head=`<div class="cmp-chips" role="group" aria-label="Elige el juego">${CMP_G.map(x=>`<button data-a="cmpG" data-v="${x}" aria-pressed="${g===x}">${x==='todos'?'Todos los juegos':MODOS[x].t}</button>`).join('')}</div>
 <div class="cmp-top"><b>${n}</b><span>${n===1?'palabra acertada':'palabras acertadas'}</span></div>`;
 if(!stats)return head+'<p class="cmp-frase">Pronto podrás compararte con quienes juegan en Diccio</p>';
 const {personas,maximo:M,bin:b,percent:pc,mean:media,heights:d}=stats;
 const B=d.length,alto=i=>d[i];
 return head+`
 <p class="cmp-frase">${n?`Superas al <b>${pc} %</b> de quienes juegan`:'Aún no has acertado palabras aquí. ¡Juega una partida!'}</p>
 <div class="histo" role="img" aria-label="${n} ${n===1?'palabra acertada':'palabras acertadas'}. La media es ${media}.${n?` Superas al ${pc} % de quienes juegan.`:''}">
 <div class="barras">${d.map((x,i)=>`<i${i===b&&n?' class="tu"':''} style="height:${alto(i)}%"></i>`).join('')}</div>
 <span class="media" style="left:${(media/M*100).toFixed(1)}%"></span>
 ${n?`<span class="yo" style="left:${((b+.5)/B*100).toFixed(1)}%;bottom:${Math.round(alto(b)/100*92)+8}px"><span class="mini-ficha"><b>${esc(inicialJugador())}</b><i></i></span></span>`:''}</div>
 <div class="ejes"><span>0</span><em style="--mean:${(media/M*100).toFixed(1)}%">Media · ${media}</em><span>${M}</span></div>
 <p class="peque" style="text-align:left;margin-top:12px">Comparado con ${personas} personas que juegan en Diccio. Solo se usan totales: nadie ve tu nombre.</p>`}

function selectComparison(game){
 CMP=game;const card=$('#cmp');if(!card)return;
 card.innerHTML=htmlCompara();
 centerComparison(true);
}
function centerComparison(focus){
 const card=$('#cmp');if(!card)return;
 const row=card.querySelector('.cmp-chips'),button=row.querySelector('[aria-pressed=true]');
 if(focus)button.focus({preventScroll:true});
 row.scrollLeft+=button.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-button.offsetWidth)/2;
}
function onbNotification(value){
 const a=O.d.aviso,scroll=$('#onb .cue').scrollTop;
 if(value)a.pal=notificationSettings({pal:value}).pal;
 else a.npal=!a.npal;
 pintaOnb();
 $('#onb .cue').scrollTop=scroll;
 $(value?'#onb [data-a=onbPal][aria-pressed=true]':'#onb [data-a=onbSwPal]').focus({preventScroll:true});
}
function abrirInstalar(){
 const pasos=a=>a.map((t,i)=>`<div class="aj"><span class="num">${i+1}</span><div><b>${t}</b></div></div>`).join('');
 abrir(`${tb('Instalar en el móvil')}<div class="cuerpo"><div class="heroc">${il('instalar')}<div><h1>Diccio en tu pantalla de inicio</h1><p>Se abre como una app, sin tienda y sin ocupar espacio.</p></div></div>
 <h2 class="etq">En iPhone, con Safari</h2><div class="grupo">${pasos(['Toca el botón Compartir','Elige «Añadir a pantalla de inicio»','Toca «Añadir»'])}</div>
 <h2 class="etq">En Android, con Chrome</h2><div class="grupo">${pasos(['Abre el menú de los tres puntos','Elige «Instalar aplicación»','Confirma con «Instalar»'])}</div></div>`);
}
function abrirPlus(){aviso('Todos los temas, fondos y letras están disponibles gratis.')}

// ===== Bienvenida =====
const PASOS=[
 {k:'hola'},
 {k:'parte',t:'Cuéntanos un poco de ti',s:'Parte 1 de 3 · 3 pasos rápidos',il:'basicos'},
 {k:'nombre',t:'¿Cómo te llamas?',s:'Así te saludamos cada día.'},
 {k:'multi',id:'metas',t:'¿Para qué quieres el alemán?',s:'Elige todas las que quieras.',ops:[['trabajo','Para el trabajo'],['papeles','Para papeles y trámites'],['gente','Para hablar con vecinos y amigos'],['hijos','Por el colegio de mis hijos'],['examen','Para un examen oficial'],['gusto','Porque me gusta']]},
 {k:'uno',id:'zona',t:'¿Dónde vives?',s:'Así sabemos qué palabras vas a oír.',ops:[['zh','Zúrich'],['be','Berna'],['bs','Basilea'],['lu','Lucerna y Suiza central'],['sg','San Galo y el este'],['ag','Argovia y Soleura'],['otra','Otra zona de Suiza'],['fuera','Todavía no vivo en Suiza']]},
 {k:'parte',t:'Personaliza la app',s:'Parte 2 de 3 · 4 pasos rápidos',il:'estilos'},
 {k:'uno',id:'nivel',t:'¿Qué tal tu alemán?',s:'Sin presión: luego puedes hacer el test.',ops:[['A0','Empiezo de cero','Nunca lo he estudiado'],['A1','Sé lo básico','Saludar, presentarme, los números'],['A2','Me defiendo','Tiendas, trámites, transporte'],['B1','Me comunico bien','Trabajo y conversaciones'],['B2','Intermedio alto','Argumentación y vocabulario más preciso'],['C1','Avanzado','Matices y lenguaje profesional'],['C2','Dominio','Precisión y expresiones idiomáticas']]},
 {k:'uno',id:'dia',t:'¿Cuántas palabras al día?',s:'Es tu objetivo diario. Lo puedes cambiar cuando quieras.',ops:[[3,'3 palabras','Tranquilo'],[5,'5 palabras','Normal'],[10,'10 palabras','En serio'],[15,'15 palabras','A tope']]},
 {k:'temas',t:'¿Qué temas te interesan?',s:'Tu feed empezará por aquí.'},
 {k:'uno',id:'suizo',t:'¿Quieres entender también el suizo alemán?',s:'En la calle se habla dialecto. Te enseñamos lo justo para entenderlo.',ops:[['si','Sí, quiero entender el dialecto','Grüezi, Merci vielmal, Znüni…'],['no','Solo alemán estándar','Puedes activarlo más tarde']]},
 {k:'parte',t:'Últimos detalles',s:'Parte 3 de 3 · 3 pasos rápidos',il:'recordatorios'},
 {k:'aviso',t:'¿Quieres palabras en tu móvil?',s:'Te mandamos palabras con su significado a lo largo del día. Tú eliges cuántas: hasta 5.'},
 {k:'fondo',t:'Elige tu fondo',s:'Lo verás detrás de cada palabra.'},
 {k:'cuenta',t:'Guarda tu progreso',s:'Crea tu cuenta gratis y no pierdas tus palabras, tu racha ni tu ruta.'},
 {k:'listo',t:'Desliza hacia arriba',s:'Cada vez que deslizas aparece una palabra nueva. Guarda las que quieras repasar.'},
];
let O=null;
function abrirOnb(){
 const d=JSON.parse(JSON.stringify(S.perfil));
 if(!S.onb){d.nivel='';d.suizo='';d.zona=''}
 ONB_P=null;O={i:0,d};pintaOnb();
}
const opcion=(v,t,s,on)=>`<button class="opt" data-a="onbOp" data-v="${v}" aria-pressed="${on}"><div>${t}${s?`<small>${s}</small>`:''}</div><span class="ck">${ic('check')}</span></button>`;
function pintaOnb(){
 const P=PASOS[O.i],d=O.d,centro=['hola','parte','listo'].includes(P.k);
 let el=$('#onb');if(!el){el=document.createElement('div');el.id='onb';app.appendChild(el)}
 let cue='',ok=true,btn='Continuar';
 if(P.k==='hola'){cue=`<div class="splash"><h1 class="logo" aria-label="Diccio">${PALABRA}</h1><p class="de">de latido.ch</p><p class="lema">Tu alemán para la vida en Suiza, palabra a palabra.</p><div class="band"></div></div>`;btn='Empezar'}
 else if(P.k==='parte')cue=`${il(P.il,'ilg')}<h1>${P.t}</h1><p class="sub">${P.s}</p>`;
 else if(P.k==='nombre'){cue=`<input class="inp" id="onbN" value="${esc(d.nombre)}" placeholder="Tu nombre" maxlength="30" autocomplete="given-name" aria-label="Tu nombre" style="font-size:20px;min-height:62px">`;ok=!!d.nombre.trim()}
 else if(P.k==='multi'){cue=P.ops.map(([v,t])=>opcion(v,t,'',d[P.id].includes(v))).join('');ok=d[P.id].length>0}
 else if(P.k==='uno'){cue=P.ops.map(([v,t,s])=>opcion(v,t,s,String(d[P.id])===String(v))).join('');ok=d[P.id]!==''&&d[P.id]!=null}
 else if(P.k==='temas'){cue=`${filaTodos('onb')}<div class="chips">${ONB_TEMAS().map(c=>`<button data-a="onbChip" data-v="${c}" aria-pressed="${d.temas.includes(c)}">${il(c,'')}${CATS[c].t}</button>`).join('')}</div>`;ok=topicSelection(d.temas,ONB_TEMAS()).count>0}
 else if(P.k==='aviso'){const p=ONB_P||(ONB_P=palNoti(null,d));cue=`<div class="noti-demo">${notiHTML(p)}</div><div class="grupo"><button class="aj" role="switch" aria-checked="${!!d.aviso.npal}" data-a="onbSwPal"><div><b>Recibir palabras</b></div><span class="sw"></span></button>${d.aviso.npal?`<div class="aj apilado"><b>¿Cuántas al día?</b><div class="seg cuantas">${[1,2,3,4,5].map(n=>`<button data-a="onbPal" data-v="${n}" aria-pressed="${d.aviso.pal===n}" aria-label="${n} ${n===1?'palabra':'palabras'} al día">${n}</button>`).join('')}</div></div>`:''}</div><p class="peque" style="text-align:left">Llegan entre las ${esc(d.aviso.desde)} y las ${esc(d.aviso.hasta)}. Lo cambias cuando quieras en Yo › Notificaciones.</p>`}
 else if(P.k==='fondo')cue=`<div class="fondos">${FONDOS.map(f=>`<button class="fnd" data-a="onbFondo" data-v="${f.id}" aria-pressed="${d.fondo===f.id}">${escena(f.id)}<span>${f.t}</span></button>`).join('')}</div>`;
 else if(P.k==='cuenta'){ACC={modo:'crear',desde:'onb'};cue=`${botonesAcceso('crear')}<p class="ac-nota">${ic('escudo')}<span>¿Tienes cuenta en Latido? Úsala aquí.</span></p>`;btn='Ahora no'}
 else if(P.k==='listo'){const f=FONDOS.find(x=>x.id===d.fondo)||FONDOS[0];cue=`<div class="movil ${f.claro?'claro':''}"><div class="bgw">${escena(f.id)}</div><div class="pw" lang="de">${renderTitle({w:'Wohnung',tipo:'die'},S.aj.color)}<small>piso, vivienda</small></div><span class="mano">${ic('arriba')}</span></div><h1>${P.t}</h1><p class="sub">${P.s}</p>`;btn='Empezar a aprender'}
 el.className='onb'+(centro?' centro':'');
 el.innerHTML=`${P.k==='hola'?'':`<div class="top"><button class="rb" data-a="onbAtras" aria-label="Atrás">${ic('atras')}</button><div class="prog"><b style="width:${O.i/(PASOS.length-1)*100}%"></b></div></div>`}
 ${centro?'':`<h1>${P.t}</h1>${P.s?`<p class="sub">${P.s}</p>`:''}`}<div class="cue">${cue}</div>
 <div class="pie"><button class="btn ${P.k==='cuenta'?'sec':''}" data-a="onbSig" id="onbBtn" ${ok?'':'disabled'}>${btn}</button>${P.k==='hola'?'<button class="ac-link ya" data-a="onbYaCuenta">Ya tengo cuenta</button><p class="peque">Una herramienta de latido.ch para la comunidad hispanohablante en Suiza</p>':''}</div>`;
 if(P.k==='nombre')setTimeout(()=>{const x=$('#onbN');if(x)x.focus()},60);
}
function terminarOnb(){
 const d=O.d;if(!d.nivel)d.nivel='A1';if(!d.suizo)d.suizo='si';
 S.perfil=d;S.seguir=[...new Set([...d.temas,...(d.suizo==='si'?['suizo','helvetismos']:['helvetismos'])])];S.onb=1;guardar();
 const el=$('#onb');if(el)el.remove();O=null;
 navigate('/descubre');
}

// ===== Cuenta: entrar o crear cuenta con Google, con Latido o con tu correo =====
// En este prototipo no hay servidor: cada forma de entrar se simula y la sesión vive en S.cuenta.
let ACC=null;
const NOMBRE_VIA={google:'Google',latido:'tu cuenta de Latido',correo:'tu correo'};
const GOOGLE_G='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const icoVia=k=>k==='google'?GOOGLE_G:k==='latido'?`<img src="${CORAZON}" alt="">`:ic('correo');
const botonesAcceso=modo=>['google','latido','correo'].map(k=>`<button class="proveedor" data-a="accVia" data-v="${k}"><span class="pi">${icoVia(k)}</span><span>${modo==='crear'?'Crear cuenta':'Entrar'} con ${k==='google'?'Google':k==='latido'?'Latido':'tu correo'}</span></button>`).join('');
const banda='<div class="banda" aria-hidden="true"></div>';
const legal=`<p class="ac-legal">Al continuar aceptas las <a href="https://www.latido.ch/terminos" target="_blank" rel="noopener">condiciones</a> y la <a href="https://www.latido.ch/privacidad" target="_blank" rel="noopener">política de privacidad</a> de latido.ch.</p>`;
function abrirEntrar(modo='crear',desde=''){
 capa.querySelectorAll('.acceso').forEach(x=>x.remove());
 ACC={modo,desde};const d=abrir(htmlEntrar(),'acceso arriba');d.id='acc';
}
function pintaEntrar(){const d=$('#acc');if(d)d.innerHTML=htmlEntrar()}
function htmlEntrar(){
 const c=ACC.modo==='crear';
 return `${banda}<header class="ac-top"><button class="rb" data-a="accCerrar" aria-label="Cerrar">${ic('x')}</button></header>
 <div class="ac-cuerpo">
  <div class="ac-marca" role="img" aria-label="Diccio de latido.ch">${PALABRA}<span>de latido.ch</span></div>
  <div class="ac-modo" role="tablist" aria-label="Entrar o crear cuenta"><button role="tab" tabindex="${!c?0:-1}" aria-selected="${!c}" data-a="accModo" data-v="entrar">Entrar</button><button role="tab" tabindex="${c?0:-1}" aria-selected="${c}" data-a="accModo" data-v="crear">Crear cuenta</button></div>
  <h1>${c?'Crea tu cuenta':'Hola de nuevo'}</h1>
  <p class="sub">${c?'Guarda tus palabras, tu racha y tu ruta en todos tus dispositivos.':'Entra y sigue justo donde lo dejaste.'}</p>
  ${botonesAcceso(ACC.modo)}
  <p class="ac-nota">${ic('escudo')}<span>¿Tienes cuenta en Latido? Úsala aquí.</span></p>

  ${legal}
 </div>`;
}
function cerrarAcceso(){capa.querySelectorAll('.acceso').forEach(x=>x.remove());refrescar()}
function abrirCorreo(modo){
 const c=modo==='crear';capa.querySelectorAll('.acceso:not(#acc)').forEach(x=>x.remove());
 const d=abrir(`${banda}<header class="ac-top"><button class="rb" data-a="cerrar" aria-label="Volver">${ic('atras')}</button></header>
 <form class="ac-cuerpo" data-f="accCorreo" data-v="${modo}" novalidate>
  <h1 class="izq">${c?'Crea tu cuenta con tu correo':'Entra con tu correo'}</h1>
  <p class="sub izq">${c?'Te enviaremos un enlace para confirmarlo.':'El mismo correo y contraseña de Latido también sirven.'}</p>
  <label class="campo"><span>Correo electrónico</span><input class="inp" id="acE" type="email" autocomplete="email" inputmode="email" maxlength="254" placeholder="nombre@correo.ch" value="${esc(ACC&&ACC.correo||'')}"></label>
  <div class="campo"><label for="acP"><span>Contraseña</span></label><div class="conojo"><input class="inp" id="acP" type="password" autocomplete="${c?'new-password':'current-password'}" maxlength="128" placeholder="${c?'8 caracteres como mínimo':'Tu contraseña'}" aria-describedby="acErr"><button type="button" class="ojo" data-a="ojo" aria-pressed="false" aria-label="Mostrar la contraseña">${ic('ojo')}</button></div></div>
  ${c?`<label class="casilla"><input type="checkbox" id="acT"><span>Acepto las <a href="https://www.latido.ch/terminos" target="_blank" rel="noopener">condiciones</a> y he leído la <a href="https://www.latido.ch/privacidad" target="_blank" rel="noopener">política de privacidad</a>.</span></label>`:`<button type="button" class="ac-link der" data-a="accRecuperar">¿Has olvidado la contraseña?</button>`}
  <p class="ac-error" id="acErr" role="alert"></p>
  <button class="btn" id="acBtn" ${c?'disabled':''}>${c?'Crear cuenta':'Entrar'}</button>
  <p class="ac-pie">${c?`¿Ya tienes cuenta? <button type="button" class="ac-link" data-a="accCambia" data-v="entrar">Entrar</button>`:`¿No tienes cuenta? <button type="button" class="ac-link" data-a="accCambia" data-v="crear">Crear cuenta</button>`}</p>
 </form>`,'acceso');
 setTimeout(()=>{const x=$('#acE',d);if(x)x.focus()},80);
}
function validaCorreo(f){
 if(!f||f.dataset.v!=='crear')return;const e=$('#acE',f).value.trim(),p=$('#acP',f).value,t=$('#acT',f);
 $('#acBtn',f).disabled=!(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)&&p.length>=8&&t&&t.checked);$('#acErr',f).textContent='';
}
function abrirRevisa(correo){
 capa.querySelectorAll('.acceso:not(#acc)').forEach(x=>x.remove());
 abrir(`${banda}<header class="ac-top"><button class="rb" data-a="accCerrar" aria-label="Cerrar">${ic('x')}</button></header>
 <div class="ac-cuerpo centro"><div class="ac-ilu">${ic('correo')}</div>
  <h1>Revisa tu correo</h1><p class="sub">Te hemos enviado un enlace a <b>${esc(correo)}</b>. Ábrelo para activar tu cuenta. Usa el enlace más reciente de tu correo.</p>
  <button class="btn sec" data-a="accReenviar">Reenviar el enlace</button>
  <button class="ac-link" data-a="accCambia" data-v="crear" style="margin-top:14px">Usar otro correo</button>
  <p class="ac-nota suave" style="margin-top:18px">¿No lo ves? Mira en la carpeta de spam.</p>

 </div>`,'acceso');
}
function abrirRecuperar(){
 abrir(`${banda}<header class="ac-top"><button class="rb" data-a="cerrar" aria-label="Volver">${ic('atras')}</button></header>
 <div class="ac-cuerpo"><h1 class="izq">Recupera tu contraseña</h1><p class="sub izq">Te enviaremos un enlace para crear una nueva.</p>
  <div id="recForm"><label class="campo"><span>Correo electrónico</span><input class="inp" id="acR" type="email" autocomplete="email" inputmode="email" maxlength="254" placeholder="nombre@correo.ch" value="${esc(ACC&&ACC.correo||'')}"></label><p class="ac-error" id="acErr" role="alert"></p><button class="btn" data-a="accEnviarRec">Enviar el enlace</button></div>
 </div>`,'acceso');
}
function abrirConLatido(){
 abrir(`${banda}<header class="ac-top"><button class="rb" data-a="cerrar" aria-label="Volver">${ic('atras')}</button><span class="ac-url">${ic('candado')}latido.ch</span><span class="hueco"></span></header>
 <div class="ac-cuerpo">
  <div class="ac-lat"><img src="${CORAZON}" alt=""><b>Latido</b></div>
  <h1>Diccio quiere usar tu cuenta de Latido</h1>
  <p class="sub">Así entras en Diccio sin crear otra contraseña.</p>
  <div class="permisos"><h2>Diccio recibirá</h2><p>${ic('check','si')}Tu correo</p><p>${ic('check','si')}Un identificador para reconocerte</p>
  <h2>No recibirá</h2><p>${ic('x','no')}Tu perfil ni lo que publicas en Latido</p><p>${ic('x','no')}Tu contraseña</p></div>
  <p class="ac-nota suave">Latido no ve tus palabras ni tu progreso en Diccio.</p>
  <button class="btn" data-a="accPermitir">Permitir</button>
  <button class="ac-sin" data-a="cerrar">Cancelar</button>
 </div>`,'acceso');
}
function iniciarSesion(correo,via){
 const nueva=!S.cuenta;S.cuenta=S.cuenta||{correo,formas:[],desde:hoy()};if(!S.cuenta.formas.includes(via))S.cuenta.formas.push(via);guardar();
 const crear=ACC&&ACC.modo==='crear',desde=ACC&&ACC.desde;
 capa.querySelectorAll('.acceso').forEach(x=>x.remove());
 aviso(crear&&nueva?'Cuenta creada: tu progreso ya se guarda':'¡Hola de nuevo!');
 if(O&&desde==='onb'){if(PASOS[O.i].k==='hola')return terminarOnb();if(PASOS[O.i].k==='cuenta')return A.onbSig()}
 refrescar();
}
function abrirMiCuenta(){if(!S.cuenta)return abrirEntrar('entrar');abrir(`${tb('Mi cuenta')}<div class="cuerpo" id="mic">${htmlMiCuenta()}</div>`)}
function repMiCuenta(){const m=$('#mic');if(m)m.innerHTML=htmlMiCuenta()}
function htmlMiCuenta(){
 const C=S.cuenta,n=C.formas.length,[y,m,dd]=C.desde.split('-');
 const fila=(k,t)=>{const on=C.formas.includes(k);return `<div class="aj"><span class="pi">${icoVia(k)}</span><div><b>${t}</b><small>${on?'Conectada':'Sin conectar'}</small></div>${on?(n>1?`<button class="btn peq sec" data-a="accQuitar" data-v="${k}">Quitar</button>`:''):`<button class="btn peq lat" data-a="accConectar" data-v="${k}">${k==='correo'?'Añadir':'Conectar'}</button>`}</div>`};
 return `<div class="card mc-top"><span class="avatar">${esc(C.correo.charAt(0).toUpperCase())}</span><div><b>${esc(C.correo)}</b><span>En Diccio desde el ${+dd}.${+m}.${y}</span></div></div>
 <h2 class="etq">Formas de entrar</h2><div class="grupo formas">${fila('google','Google')}${fila('latido','Cuenta de Latido')}${fila('correo','Correo y contraseña')}</div>
 <p class="peque" style="text-align:left;margin-top:-12px">Siempre queda al menos una forma de entrar.</p>
 <h2 class="etq">Tus datos</h2><div class="grupo">
 <button class="aj" data-a="accDescargar">${ic('bajar')}<div><b>Descargar mis datos</b><small>Tus palabras, listas y progreso</small></div></button>
 <button class="aj" data-a="accSalir">${ic('salir')}<div><b>Cerrar sesión</b><small>Tu progreso queda guardado en tu cuenta</small></div></button>
 <button class="aj peligro" data-a="accEliminar">${ic('papelera')}<div><b>Eliminar mi cuenta</b><small>Tu cuenta de Latido no se toca</small></div></button></div>
 <p class="peque">Tu correo nunca se muestra a otras personas.</p>`;
}
const RUTAS_ACCESO={'entrar':()=>abrirEntrar('entrar'),'crear-cuenta':()=>abrirEntrar('crear'),'entrar-correo':()=>{abrirEntrar('entrar');abrirCorreo('entrar')},'crear-cuenta-correo':()=>{abrirEntrar('crear');abrirCorreo('crear')},'revisa-tu-correo':()=>{abrirEntrar('crear');abrirRevisa('nombre@correo.ch')},'recuperar-contrasena':()=>{abrirEntrar('entrar');abrirRecuperar()},'con-latido':()=>{abrirEntrar('entrar');abrirConLatido()},'mi-cuenta':()=>abrirMiCuenta()};
function rutaAcceso(t){if(RUTAS_ACCESO[t])RUTAS_ACCESO[t]()}

// ===== acciones =====
const ids=v=>String(v).split('\u001f').map(id=>POR[id]).filter(Boolean);
const A={
 tab:v=>navigate(sectionPath(v)),
 cerrar:()=>cerrar(),
 sigPal:()=>{const fe=$('#feed');if(fe)fe.scrollBy({top:fe.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},
 cerrarHoja:()=>cerrarHoja(),
 si:()=>{const f=alConfirmar;alConfirmar=null;cerrarHoja();if(f)f()},
 frase:(_,button)=>toggleExample(button),
 decir:v=>{const p=POR[v];if(p)decir(completa(p))},
 oir:()=>{if(Q&&Q.p)decir(completa(Q.p.w))},
 info:v=>hInfo(v),
 fav:(v,b)=>{const on=!S.favs.includes(v);S.favs=on?[v,...S.favs]:S.favs.filter(x=>x!==v);guardar();marcarBotones(`.acc [data-a="fav"][data-v="${CSS.escape(v)}"]`,on);aviso(on?'Añadida a «Me gustan»':'Quitada de «Me gustan»');if(b?.dataset.hoja){
  b.setAttribute('aria-pressed',String(on));b.classList.toggle('sec',on);
  b.lastChild.textContent=on?' Te gusta':' Me gusta';
 }if(tab==='bolsillo')refrescar()},
 marcar:v=>{const l=S.listas[0],on=!l.ids.includes(v);l.ids=on?[v,...l.ids]:l.ids.filter(x=>x!==v);guardar();marcarGuardar(v,on);aviso(on?'Guardada en tu mochila':'Quitada de tu mochila')},
 compartirApp:hCompartir,
 copiarApp:async()=>{
  cerrarHoja();
  try{await navigator.clipboard.writeText(shareMessage);aviso('Enlace copiado')}
  catch{aviso('No se pudo copiar')}
 },
 compartirMas:async()=>{
  cerrarHoja();
  try{await navigator.share(invite)}
  catch(error){if(error.name!=='AbortError')aviso('No se pudo compartir')}
 },
 compartir:v=>{const p=POR[v];if(!p)return;cerrarHoja();const t=`${lema(p)}: ${p.es}${p.ej?'\n«'+p.ej.replace(/\*/g,'')+'»':''}\nAprendida con Diccio de latido.ch`;try{navigator.clipboard.writeText(t).then(()=>aviso('Copiada para compartir'),()=>aviso('No se pudo copiar'))}catch(e){aviso('No se pudo copiar')}},
 aLista:v=>hLista(v),
 mas:v=>hMas(v),
 temasFeed:()=>hTemas(),
 chipTema:(v,b)=>{const on=!S.seguir.includes(v);S.seguir=on?[...S.seguir,v]:S.seguir.filter(x=>x!==v);guardar();temasCambio=true;b.setAttribute('aria-pressed',on);refTodos()},
 todos:v=>{const[ids,selected]=selTodos(v),summary=topicSelection(selected,ids),next=toggleAllTopics(selected,ids);
  if(v==='onb'){O.d.temas=next;pintaOnb();S._onboarding=structuredClone(O);S.perfil={...S.perfil,...O.d};guardar();document.querySelector('#onb [data-a=todos]')?.focus({preventScroll:true});return}
  S.seguir=next;guardar();temasCambio=true;
  document.querySelectorAll('[data-a=chipTema]').forEach(b=>b.setAttribute('aria-pressed',next.includes(b.dataset.v)));
  document.querySelectorAll('[data-a=swSeguir]').forEach(b=>b.setAttribute('aria-checked',next.includes(b.dataset.v)));
  refTodos();aviso(summary.all?'Sin temas marcados: saldrán palabras de todos':'Todos los temas marcados');
 },
 explorar:()=>{cerrarHoja();abrirTemas()},
 subB:(v,b)=>{subB=v;pintar();if(b)document.querySelector(`.pestas [data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})},
 enLista:(v,b)=>{const k=v.indexOf('|'),l=S.listas.find(x=>x.id===v.slice(0,k)),id=v.slice(k+1);if(!l)return;const on=!l.ids.includes(id);l.ids=on?[id,...l.ids]:l.ids.filter(x=>x!==id);guardar();b.setAttribute('aria-pressed',on);b.querySelector('small').textContent=l.ids.length+' palabras';if(l.id==='repaso')marcarGuardar(id,on)},
 stats:()=>hStats(),
 ajDia:()=>hDia(),
 plus:()=>abrirPlus(),
 plan:(v,b)=>document.querySelectorAll('.plan').forEach(x=>x.setAttribute('aria-pressed',x===b)),
 activarPlus:()=>abrirPlus(),
 quitarPlus:()=>abrirPlus(),
 buscar:()=>abrirBuscar(),
 seguir:()=>abrirSeguir(),
 cat:v=>abrirCat(v),
 seguirCat:(v,b)=>{if(!libre(v))return abrirPlus();const on=!S.seguir.includes(v);S.seguir=on?[...S.seguir,v]:S.seguir.filter(x=>x!==v);guardar();temasCambio=true;b.outerHTML=botonSeguir(v);aviso(on?'Saldrá en tus palabras':'Ya no sale en tus palabras')},
 jugarCat:v=>nuevaPartida({modo:'mezcla',pool:palabrasDe(v),n:10,vidas:3}),
 tarjCat:v=>abrirTarjetas(palabrasDe(v),{titulo:CATS[v].t}),
 jugarIds:v=>{const p=ids(v);nuevaPartida({modo:'mezcla',pool:p,n:Math.min(10,Math.max(5,p.length)),vidas:3})},
 tarjIds:v=>abrirTarjetas(ids(v)),
 favs:()=>irBolsillo('gustan'),listas:()=>irBolsillo('listas'),lista:v=>abrirLista(v),propias:()=>irBolsillo('mias'),hist:()=>irBolsillo('vistas'),nuevaPal:()=>abrirNueva(),
 borrarLista:v=>{const l=S.listas.find(x=>x.id===v);if(l)confirmar('¿Borrar «'+esc(l.n)+'»?','Las palabras no se borran, solo la lista.','Borrar',()=>{S.listas=S.listas.filter(x=>x.id!==v);guardar();cerrar();const c=$('#lls');if(c)c.innerHTML=htmlListas()})},
 tipoP:(v,b)=>document.querySelectorAll('#tp button').forEach(x=>x.setAttribute('aria-pressed',x===b)),
 tarjetas:()=>{const r=paraRepasar();abrirTarjetas(r.length?r:pool(),{titulo:r.length?'Para repasar':'Tarjetas'})},
 fallos:()=>{const f=fallos();if(!f.length)return aviso('Todavía no tienes fallos. ¡Sigue así!');nuevaPartida({modo:'mezcla',pool:f,n:Math.min(10,Math.max(5,f.length)),vidas:3})},
 test:()=>{cerrarHoja();abrirTest()},eligeNivel:()=>elegirNivel(),
 guardarNivel:()=>{S.perfil.nivel=Q.nivel;S.test=1;guardar();temasCambio=true;cerrar();aviso('Nivel guardado: '+S.perfil.nivel)},
 reto:v=>nuevaPartida({modo:'mezcla',pool:pool(),reto:v,n:v==='cero'?15:1e9,vidas:v==='cero'?1:3}),
 modo:v=>nuevaPartida({modo:v,pool:pool(),n:10,vidas:3}),
 resp:v=>responder(+v),
 sigQ:()=>{const f=$('#quiz .fb');if(f)f.remove();siguiente()},
 otra:()=>{const c=Q?Q.cfg:null;cerrar();if(c)c.test?abrirTest():nuevaPartida(c)},
 finQ:v=>{cerrar();if(v!==''&&v!=null)setTimeout(()=>capCompleto(+v),280)},
 girar:()=>{const c=$('#tarj .cara');if(c)c.classList.toggle('vuelta')},
 tarjSi:()=>{if(!T)return;const p=T.ps[T.i];if(!p)return;const w=ws(p.id);w.c=Math.min(5,w.c+1);w.ok++;T.sabe++;T.i++;guardar();pintaTarj()},
 tarjNo:()=>{if(!T)return;const p=T.ps[T.i];if(!p)return;const w=ws(p.id);w.c=0;T.otra.push(p);T.i++;guardar();pintaTarj()},
 tarjOtra:()=>{const r=T.otra,o=T.o;cerrar();abrirTarjetas(r,{titulo:o.titulo})},
 nodo:v=>{const[ci,i]=v.split('|').map(Number),h=S.camino[ci]||0;if(!capAbierto(ci))return aviso('Termina primero la etapa '+ci);if(i>h)return aviso('Termina primero el juego anterior');jugarNodo(ci,i)},
 ajustes:()=>abrirAjustes(),estilos:()=>abrirEstilos(),fondos:()=>abrirFondos(),avisos:()=>navigate('/yo/notificaciones'),instalar:()=>abrirInstalar(),
 sw:v=>{S.aj[v]=!S.aj[v];guardar();repAj()},
 swSuizo:()=>{S.perfil.suizo=S.perfil.suizo==='no'?'si':'no';guardar();repAj()},
 ajNivel:v=>{if(!['A0',...LEVELS].includes(v))return;S.perfil.nivel=v;guardar();temasCambio=true;repAj();if(hoja.dataset.tipo==='nivel'){cerrarHoja();aviso('Nivel '+v+' guardado')}refrescar()},
 ajDiaN:v=>{S.perfil.dia=+v;guardar();repAj();if(hoja.classList.contains('on')){cerrarHoja();aviso('Objetivo: '+v+' palabras al día')}actMeta()},
 ajVel:v=>{S.aj.vel=+v;guardar();repAj();decir('Guten Tag')},
 tema:v=>{S.aj.tema=v;guardar();aplicarTema();const e=$('#est');if(e)e.innerHTML=htmlEstilos();repAj()},
 estilo:v=>{S.aj.estilo=v;guardar();aplicarTema();const e=$('#est');if(e)e.innerHTML=htmlEstilos();repAj()},
 fondo:v=>{S.perfil.fondo=v;guardar();const e=$('#fds');if(e)e.innerHTML=htmlFondos();repAj();aviso('Fondo cambiado')},
 swSeguir:(v,b)=>{const on=!S.seguir.includes(v);S.seguir=on?[...S.seguir,v]:S.seguir.filter(x=>x!==v);guardar();temasCambio=true;b.setAttribute('aria-checked',on);refTodos()},
 swAviso:()=>{S.perfil.aviso.on=!S.perfil.aviso.on;guardar();repAv()},
 swPal:()=>{S.perfil.aviso.npal=!S.perfil.aviso.npal;guardar();repAv()},
 avPal:v=>{S.perfil.aviso.pal=notificationSettings({pal:v}).pal;guardar();repAv()},
 avQue:v=>{S.perfil.aviso.que=v;NOTI_P=null;guardar();repAv()},
 otraNoti:()=>{NOTI_P=palNoti(NOTI_P?.id);repAv()},
 probarNoti:()=>lanzarNoti(),
 notiAbrir:v=>{quitarNoti();hInfo(v)},
 cmpG:selectComparison,
 avDia:(v,b)=>{const d=S.perfil.aviso.dias,i=+v;S.perfil.aviso.dias=d.includes(i)?d.filter(x=>x!==i):[...d,i];guardar();b.setAttribute('aria-pressed',S.perfil.aviso.dias.includes(i))},
 repetirOnb:()=>{capa.innerHTML='';abrirOnb()},
 crearCuenta:()=>abrirEntrar('crear'),
 entrarCuenta:()=>abrirEntrar('entrar'),
 miCuenta:()=>abrirMiCuenta(),
 accModo:v=>{ACC.modo=v;pintaEntrar()},
 accVia:v=>{if(!ACC)ACC={modo:'crear',desde:''};if(v==='google')return iniciarSesion('tucorreo@gmail.com','google');if(v==='latido')return abrirConLatido();abrirCorreo(ACC.modo)},
 accCerrar:()=>cerrarAcceso(),
 accSin:()=>{const enOnb=O&&PASOS[O.i].k==='cuenta';cerrarAcceso();if(enOnb)A.onbSig()},
 accCambia:v=>{capa.querySelectorAll('.acceso:not(#acc)').forEach(x=>x.remove());if(!$('#acc'))abrirEntrar(v);ACC.modo=v;pintaEntrar();abrirCorreo(v)},
 accRecuperar:()=>abrirRecuperar(),
 accEnviarRec:()=>{const i=$('#acR'),ok=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim());if(!ok){$('#acErr').textContent='Escribe un correo válido, por ejemplo nombre@correo.ch.';return i.focus()}$('#recForm').outerHTML=`<div class="ac-aviso ok" role="status">${ic('check')}<span>Si hay una cuenta con ese correo, te llegará un enlace en unos minutos. Caduca en 1 hora.</span></div><button class="btn" data-a="accCambia" data-v="entrar">Volver a entrar</button>`},
 accPermitir:()=>iniciarSesion('tucorreo@latido.ch','latido'),
 accConfirmar:()=>iniciarSesion(ACC.correo||'tucorreo@correo.ch','correo'),
 accReenviar:()=>aviso('Te hemos enviado otro enlace'),
 ojo:(v,b)=>{const i=b.parentElement.querySelector('input'),on=i.type==='password';i.type=on?'text':'password';b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Ocultar la contraseña':'Mostrar la contraseña');b.innerHTML=ic(on?'ojoNo':'ojo')},
 accConectar:v=>{if(!S.cuenta.formas.includes(v))S.cuenta.formas.push(v);guardar();repMiCuenta();aviso(v==='correo'?'Contraseña creada':'Conectada')},
 accQuitar:v=>{if(S.cuenta.formas.length<2)return;S.cuenta.formas=S.cuenta.formas.filter(x=>x!==v);guardar();repMiCuenta();aviso('Ya no entras con '+NOMBRE_VIA[v])},
 accDescargar:()=>aviso('En la app real te llega un archivo con tus datos'),
 accSalir:()=>confirmar('¿Cerrar sesión?','Tu progreso queda guardado en tu cuenta. En este dispositivo seguirás sin cuenta.','Cerrar sesión',()=>{S.cuenta=null;guardar();capa.innerHTML='';refrescar();aviso('Has cerrado sesión')}),
 accEliminar:()=>confirmar('¿Eliminar tu cuenta de Diccio?','Se borran tu cuenta y tu progreso guardado en ella. Tu cuenta de Latido no se toca. No se puede deshacer.','Eliminar',()=>{S.cuenta=null;guardar();capa.innerHTML='';refrescar();aviso('Cuenta eliminada')}),
 borrar:()=>confirmar('¿Borrar todo tu progreso?','Se borran tus palabras vistas, listas, rachas y ajustes de este navegador. No se puede deshacer.','Borrar todo',()=>{S=BASE();guardar();capa.innerHTML='';aplicarTema();irTab('descubre');abrirOnb()}),
 onbSig:()=>{if(O.i>=PASOS.length-1)return terminarOnb();O.i++;if(PASOS[O.i].k==='cuenta'&&S.cuenta)O.i++;pintaOnb()},
 onbAtras:()=>{if(O.i>0){O.i--;if(PASOS[O.i].k==='cuenta'&&S.cuenta&&O.i>0)O.i--;pintaOnb()}},
 onbYaCuenta:()=>abrirEntrar('entrar','onb'),
 onbOp:v=>{const P=PASOS[O.i];if(P.k==='multi'){const a=O.d[P.id];O.d[P.id]=a.includes(v)?a.filter(x=>x!==v):[...a,v]}else O.d[P.id]=P.id==='dia'?+v:v;pintaOnb()},
 onbChip:v=>{const a=O.d.temas;O.d.temas=a.includes(v)?a.filter(x=>x!==v):[...a,v];pintaOnb()},
 onbFondo:v=>{O.d.fondo=v;pintaOnb()},
 onbSwPal:()=>onbNotification(),
 onbPal:v=>onbNotification(v),
};
const F={
 nuevaLista:f=>{const i=$('#nl',f),n=i.value.trim();if(!n)return i.focus();const l={id:'l'+Date.now(),n,ids:f.dataset.v?[f.dataset.v]:[]};S.listas.push(l);guardar();if(f.dataset.v){hLista(f.dataset.v);aviso('Lista creada')}else{const c=$('#lls');if(c)c.innerHTML=htmlListas()}},
 accCorreo:f=>{
  const c=f.dataset.v==='crear',e=$('#acE',f).value.trim(),p=$('#acP',f).value,err=$('#acErr',f);
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){err.textContent='Escribe un correo válido, por ejemplo nombre@correo.ch.';return $('#acE',f).focus()}
  if(c&&p.length<8){err.textContent='La contraseña necesita 8 caracteres como mínimo.';return $('#acP',f).focus()}
  if(!p){err.textContent='Escribe tu contraseña.';return $('#acP',f).focus()}
  if(c&&!$('#acT',f).checked){err.textContent='Marca la casilla para crear la cuenta.';return}
  ACC.correo=e;
  if(c)abrirRevisa(e);else iniciarSesion(e,'correo');
 },
 propia:f=>{
  const g=s=>($(s,f).value||'').trim(),w=g('#pw'),es=g('#pe');if(!w||!es)return;
  const tipo=($('#tp [aria-pressed=true]',f)||{}).dataset?.v||'e';let ej=g('#pj');
  if(ej&&!ej.includes('*')){const k=ej.toLowerCase().indexOf(w.toLowerCase());if(k>=0)ej=ej.slice(0,k)+'*'+ej.slice(k,k+w.length)+'*'+ej.slice(k+w.length)}
  const p={id:'u'+Date.now(),cat:'propias',tipo,w,ex:g('#px'),ipa:'',es,ej,ejEs:g('#pjs'),niv:'',nota:'Palabra añadida por ti.',alt:''};
  S.propias.push(p);POR[p.id]=p;guardar();capa.innerHTML='';irBolsillo('mias');aviso('Palabra guardada en tu mochila');
 },
};

// ===== eventos =====
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!app.contains(b))return;const f=A[b.dataset.a];if(f)f(b.dataset.v,b,e)});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();if(F[f.dataset.f])F[f.dataset.f](f)});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='q')pintaRes(t.value);
 else if(t.id==='ajn'){S.perfil.nombre=t.value;guardar()}
 else if(t.closest&&t.closest('form[data-f=accCorreo]'))validaCorreo(t.closest('form'));
 else if(t.id==='onbN'&&O){O.d.nombre=t.value;const b=$('#onbBtn');if(b)b.disabled=!t.value.trim()}
});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='acT')validaCorreo(t.closest('form'));if(t.closest('#avs'))timeChange(t)});
document.addEventListener('keydown',e=>{
 if(e.target.matches('.pestas [role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
  e.preventDefault();const tabs=[...document.querySelectorAll('.pestas [role=tab]')],i=tabs.indexOf(e.target),next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  A.subB(tabs[next].dataset.v,e.target);return;
 }
 if(e.key==='Escape'&&(hoja.classList.contains('on')||capa.lastElementChild)){e.preventDefault();return hoja.classList.contains('on')?cerrarHoja():cerrar()}
 if(e.key==='Enter'&&e.target.id==='onbN'&&O&&e.target.value.trim()){e.preventDefault();return A.onbSig()}
 const enBoton=e.target.tagName==='BUTTON'||e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA';
 if(Q&&$('#quiz')&&!hoja.classList.contains('on')){if(/^[1-3]$/.test(e.key)&&!Q.resp){const b=document.querySelectorAll('#quiz .op')[+e.key-1];if(b)responder(+e.key-1)}else if(e.key==='Enter'&&!enBoton&&$('#quiz .fb'))A.sigQ()}
 if(T&&$('#tarj')&&!enBoton){if(e.key===' '){e.preventDefault();A.girar()}else if(e.key==='ArrowRight')A.tarjSi();else if(e.key==='ArrowLeft')A.tarjNo()}
 if(tab==='descubre'&&!capa.lastElementChild&&!hoja.classList.contains('on')&&!$('#onb')&&(e.key==='ArrowDown'||e.key==='ArrowUp')){const fe=$('#feed');if(fe){e.preventDefault();fe.scrollBy({top:(e.key==='ArrowDown'?1:-1)*fe.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}
});
window.addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(VISTAS[t]||ALIAS[t])navigate(sectionPath(t));else rutaAcceso(t)});

// ===== pantalla de carga: «diccio» se escribe letra a letra y debajo aparece «de latido.ch» =====
function pantallaCarga(){
 const app=$('#app');if(!app||$('#carga'))return;
 const el=document.createElement('div');el.id='carga';el.setAttribute('role','img');el.setAttribute('aria-label','Diccio de latido.ch');
 el.innerHTML=CARGA+'<p class="de">de latido.ch</p>';app.appendChild(el);
 const ls=[...el.querySelectorAll('.l')],cur=el.querySelector('.cur'),xs=(el.querySelector('svg').dataset.x||'').split(',').map(Number);
 const pon=i=>{cur.style.transform=`translateX(${xs[i]||0}px)`};
 const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,tt=[],t=(f,ms)=>tt.push(setTimeout(f,ms));
 let hecho=false;
 const cerrar=()=>{if(hecho)return;hecho=true;tt.forEach(clearTimeout);document.removeEventListener('keydown',cerrar,true);
  el.classList.add('fuera');setTimeout(()=>el.remove(),quieto?0:380)};
 el.addEventListener('pointerdown',cerrar);document.addEventListener('keydown',cerrar,true);  // tocar o pulsar una tecla la salta
 if(quieto){ls.forEach(l=>l.classList.add('on'));pon(ls.length);el.classList.add('firma');t(cerrar,1000);return}
 const ini=300,paso=120,fin=ini+ls.length*paso;
 el.classList.add('escribe');pon(0);
 ls.forEach((l,i)=>t(()=>{l.classList.add('on');pon(i+1)},ini+i*paso));
 t(()=>el.classList.remove('escribe'),fin+40);
 t(()=>el.classList.add('firma'),fin+160);
 t(cerrar,fin+1300);
}

// ===== arranque =====
function arranca(d){
 cargar(d);S.propias.forEach(p=>{POR[p.id]=p});
 aplicarTema();
 document.querySelectorAll('#barra .ico').forEach(s=>{s.innerHTML=ic(s.dataset.i)});
 voces();if(TTS)try{speechSynthesis.onvoiceschanged=voces}catch(e){}
 irTab(location.pathname.split('/')[1]||'descubre');
 if(!S.onb)abrirOnb();
 route();
 pantallaCarga();
}

// Adapter between the reference interaction engine, browser routes and real accounts.
let routing=false,accountReturn=sessionStorage.getItem('diccio:return')||'/descubre',sessionUser=null,sessionReady=false;
// Only a session accepted by the account service can unlock the application.
function welcome(){
 discoverBack.stop();sessionReady=false;
 clearTimeout(tVista);pararQuiz();O=null;$('#onb')?.remove();cerrarHoja();
 $('#barra').hidden=true;app.classList.remove('enfeed','fclaro');
 vista.innerHTML=`<div id="welcome" class="onb centro"><div class="cue"><div class="splash"><h1 class="logo" aria-label="Diccio">${PALABRA}</h1><p class="de">de latido.ch</p><p class="lema">Tu alemán para la vida en Suiza, palabra a palabra.</p><div class="band"></div></div></div><div class="pie"><button class="btn" data-a="entrarCuenta">Entrar</button><button class="ac-link ya" data-a="crearCuenta">Crear cuenta</button><p class="peque">Una herramienta de latido.ch para la comunidad hispanohablante en Suiza</p></div></div>`;
}
const referenceTab=irTab;
irTab=function(name){if(!sessionUser){capa.innerHTML='';welcome();return}if(!sessionReady)return;$('#barra').hidden=false;return referenceTab(name)};
const referenceRefresh=refrescar;
refrescar=function(){
 if(!sessionUser||!sessionReady)return;
 const chip=document.activeElement.closest('#cmp [data-a=cmpG]')?.dataset.v;
 referenceRefresh();
 if(chip)$('#cmp [data-v="'+chip+'"]')?.focus({preventScroll:true});
};
preguntar=()=>nextQuestion(Q,PAL.filter(p=>S.perfil.suizo!=='no'||p.cat!=='suizo'),!!vozDE);
terminada=()=>gameFinished(Q);
const referenceGame=nuevaPartida;
nuevaPartida=function(options){if(!nextQuestion({...options,i:0,usadas:[]},PAL,!!vozDE))return aviso('No hay suficientes palabras distintas para este juego. Prueba con tarjetas u otro tema.');return referenceGame(options)};
const referenceNode=jugarNodo;
jugarNodo=function(chapter,index){if(CAPITULOS[chapter].cat==='suizo'&&S.perfil.suizo==='no')return aviso('Activa el suizo alemán en Ajustes para jugar esta etapa.');return referenceNode(chapter,index)};
const referenceSeen=verPalabra;
const referenceMeta=actMeta;
actMeta=function(){referenceMeta();document.querySelectorAll('button.anillo').forEach(button=>button.setAttribute('aria-label',`Objetivo de hoy: ${Math.min(S.dia.vistas.length,S.perfil.dia)} de ${S.perfil.dia} palabras`))};
verPalabra=function(word){
 if(!sessionUser||document.hidden||$('#onb')||capa.lastElementChild||hoja.classList.contains('on')||tab!=='descubre')return;
 referenceSeen(word);
 let announcer=$('#word-announcement');if(!announcer){announcer=document.createElement('div');announcer.id='word-announcement';announcer.className='sr-only';announcer.setAttribute('role','status');announcer.setAttribute('aria-atomic','true');app.append(announcer)}
 announcer.innerHTML=`<span lang="de">${esc(completa(word))}. ${esc(extra(word))}.</span> ${esc(word.es)}. ${esc(word.nota)} ${esc(altTxt(word))}`;
 [...document.querySelectorAll('#feed article')].forEach((node,index)=>{node.inert=index!==iVista;node.setAttribute('aria-hidden',String(index!==iVista))});
};
for(const [name,correct]of [['tarjSi',true],['tarjNo',false]]){const original=A[name];A[name]=()=>{if(T?.ps[T.i]){const p=T.ps[T.i];persistence.answer(p.id,correct);S.stats.r++;if(correct)S.stats.ok++;else ws(p.id).ko++;}original()};}
const discoverBack=createDiscoverBack({
 warn:aviso,
 closeLayer(){
  if(hoja.classList.contains('on')){cerrarHoja();return true}
  if(capa.lastElementChild){cerrar();return true}
  if(O?.i>1){A.onbAtras();return true}
  if($('#install-banner')){dismissInstallOffer();return true}
  const expanded=$('#feed .pal[data-i="'+iVista+'"] .frase[aria-expanded=true]');
  if(expanded){toggleExample(expanded);return true}
  return false;
 }
});
function navigate(path,replace=false){
 path=path==='/'&&!sessionUser?'/':canonicalPath(path);
 if(location.pathname!==path){
  const fromSection=!replace&&path==='/descubre'&&sectionForPath(location.pathname);
  history[replace?'replaceState':'pushState'](fromSection?{diccioBack:'internal'}:null,'',path);
 }
 route();
}
function route(){
 if(routing)return;routing=true;
 try{
  const raw=location.pathname.replace(/\/$/,'')||'/',path=raw==='/'&&!sessionUser?'/':canonicalPath(raw);
  if(path!==location.pathname)history.replaceState(null,'',path+location.search+location.hash);
  if(!sessionUser){
   welcome();
   const publicRoutes=['/entrar','/crear-cuenta','/entrar/correo','/crear-cuenta/correo','/revisa-tu-correo','/recuperar-contrasena','/con-latido'];
   if(path==='/'){accountReturn='/descubre';sessionStorage.setItem('diccio:return',accountReturn);capa.innerHTML='';return}
   if(!publicRoutes.includes(path)&&!path.startsWith('/auth/')){
    accountReturn=path;sessionStorage.setItem('diccio:return',path);
    history.replaceState(null,'','/entrar');capa.innerHTML='';originalEntry('entrar');return;
   }
  }
  if(path==='/yo/notificaciones'){irTab('yo');abrirAvisos();return}
  const section=sectionForPath(path);
  if(section){irTab(section);return}
  const access={'/entrar':'entrar','/crear-cuenta':'crear-cuenta','/entrar/correo':'entrar-correo','/crear-cuenta/correo':'crear-cuenta-correo','/revisa-tu-correo':'revisa-tu-correo','/recuperar-contrasena':'recuperar-contrasena','/con-latido':'con-latido','/mi-cuenta':'mi-cuenta'};
  if(access[path]){capa.innerHTML='';rutaAcceso(access[path]);return}
  if(path.startsWith('/auth/')){abrir(`${tb('Tu cuenta')}<div class="cuerpo"><p role="status">Comprobando tu acceso…</p><div class="skeleton"></div></div>`);return}
  capa.innerHTML='';vista.innerHTML=`<div class="cuerpo"><img src="/marca/diccio-logo.svg" alt="Diccio"><h1>No encontramos esta página</h1><p>Vuelve a tus palabras y sigue aprendiendo.</p><button class="btn" data-a="tab" data-v="descubre">Volver a Descubre</button></div>`;
 }finally{routing=false;discoverBack.sync(sessionReady&&!!sessionUser)}
}
const accountPath=(path)=>{if(!routing){if(!/^\/(entrar|crear-cuenta|revisa-tu-correo|recuperar-contrasena|con-latido|mi-cuenta|auth)/.test(location.pathname))accountReturn=location.pathname;sessionStorage.setItem('diccio:return',accountReturn);history.pushState(null,'',path)}};
const originalEntry=abrirEntrar,originalEmail=abrirCorreo,originalReview=abrirRevisa,originalRecovery=abrirRecuperar,originalMine=abrirMiCuenta;
abrirConLatido=function(){abrir(`${banda}${tb('Tu cuenta de Latido')}<div class="ac-cuerpo"><div class="ac-lat"><img src="${CORAZON}" alt=""><b>Latido</b></div><h1>Usa tu cuenta de Latido</h1><p class="sub">Tu correo y contraseña existentes también sirven en Diccio.</p><div class="permisos"><h2>Tu Diccio, por separado</h2><p>Tus palabras, listas y progreso se guardan solo en Diccio.</p><p>Lo que publicas en Latido sigue allí.</p></div><button class="btn" data-a="accPermitir">Entrar con mi correo</button><button class="ac-sin" data-a="cerrar">Cancelar</button></div>`,'acceso')};
abrirEntrar=function(mode='crear',from=''){accountPath(mode==='crear'?'/crear-cuenta':'/entrar');return originalEntry(mode,from)};
abrirCorreo=function(mode){accountPath(mode==='crear'?'/crear-cuenta/correo':'/entrar/correo');return originalEmail(mode)};
abrirRevisa=function(email){accountPath('/revisa-tu-correo');return originalReview(email)};
abrirRecuperar=function(){accountPath('/recuperar-contrasena');return originalRecovery()};
abrirMiCuenta=function(){accountPath('/mi-cuenta');return originalMine()};
const originalCloseAccess=cerrarAcceso;
cerrarAcceso=function(){if(!sessionUser){capa.innerHTML='';return navigate('/',true)}history.replaceState(null,'',canonicalPath(accountReturn||'/descubre'));originalCloseAccess()};
const referenceClose=cerrar;
cerrar=function(){
 const top=capa.lastElementChild;
 if(top?.querySelector('#avs'))return navigate('/yo',true);
 if(top?.classList.contains('acceso')){const path=location.pathname==='/recuperar-contrasena'?'/entrar/correo':location.pathname==='/auth/restablecer'?'/yo':ACC?.modo==='crear'?'/crear-cuenta':'/entrar';return navigate(path,true)}
 if(location.pathname==='/mi-cuenta')return navigate('/yo',true);
 return referenceClose();
};
const operation=async(fn,target)=>{
 const layer=capa.lastElementChild,buttons=layer?[...layer.querySelectorAll('button[type=submit],button.btn')]:[];
 if(layer?.getAttribute('aria-busy')==='true')return;
 layer?.setAttribute('aria-busy','true');buttons.forEach(b=>b.disabled=true);
 try{return await fn()}catch(error){const node=target||layer?.querySelector('[role=alert]');if(node)node.textContent=error.message;else aviso(error.message)}
 finally{layer?.removeAttribute('aria-busy');buttons.forEach(b=>b.disabled=false)}
};
persistence.configure({getState:()=>S,onChange:value=>{
 const before=JSON.stringify([S.seguir,S.propias,S.perfil.fondo,S.perfil.nivel,S.aj.trad,S.aj.color]),account=S.cuenta,base=BASE();S={...base,...value,perfil:{...base.perfil,...value.perfil},aj:{...base.aj,...value.aj},cuenta:account};
 S.propias.forEach(p=>POR[p.id]=p);aplicarTema();voces();if(before!==JSON.stringify([S.seguir,S.propias,S.perfil.fondo,S.perfil.nivel,S.aj.trad,S.aj.color]))temasCambio=true;
 if(!Q&&!O){refrescar();document.querySelectorAll('#feed [data-a=fav]').forEach(b=>{const on=S.favs.includes(b.dataset.v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});document.querySelectorAll('#feed [data-a=marcar]').forEach(b=>{const on=S.listas[0].ids.includes(b.dataset.v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);const label=b.querySelector('span');if(label)label.textContent=on?'En tu mochila':'Guardar'})}
},onStatus:message=>{const node=$('#sync-status');if(node)node.textContent=message}});
const accounts=createAccounts({onStatus:aviso,onSignedOut:()=>{sessionUser=null;S.cuenta=null;persistence.logout();capa.innerHTML='';welcome();history.replaceState(null,'','/');},onSession:async(session,client)=>{
 const user=session.user;sessionUser=user;sessionReady=false;
 const identity={correo:user.email,formas:[...new Set((user.identities||[]).map(i=>i.provider==='email'?'correo':i.provider))],desde:(user.created_at||new Date().toISOString()).slice(0,10)};
 if(!identity.formas.length)identity.formas=['correo'];
 S.cuenta=identity;await persistence.connect(client,session);S.cuenta=identity;sessionReady=true;
 capa.querySelectorAll('.acceso').forEach(x=>x.remove());
 O=null;$('#onb')?.remove();$('#barra').hidden=false;
 navigate(accountReturn||'/descubre',true);
 if(!S.onb)abrirOnb();
}});
A.accSin=()=>cerrarAcceso();
A.accModo=mode=>{ACC.modo=mode;accountPath(mode==='crear'?'/crear-cuenta':'/entrar');pintaEntrar();capa.querySelector('.ac-modo [aria-selected=true]')?.focus()};
A.accVia=via=>{if(via==='google')return operation(()=>accounts.google());if(via==='latido')return abrirConLatido();abrirCorreo(ACC.modo)};
F.accCorreo=form=>operation(async()=>{
 const creating=form.dataset.v==='crear',email=$('#acE',form).value.trim(),password=$('#acP',form).value,terms=$('#acT',form)?.checked;
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw new Error('Escribe un correo válido.');
 if(!password)throw new Error('Escribe tu contraseña.');ACC.correo=email;
 await accounts.email({email,password,creating,terms});if(creating)abrirRevisa(email);
},$('#acErr',form));
A.accEnviarRec=()=>operation(async()=>{const email=$('#acR').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw new Error('Escribe un correo válido.');await accounts.recover(email);$('#recForm').innerHTML='<p class="ac-aviso ok" role="status">Si hay una cuenta con ese correo, te llegará un enlace en unos minutos. Usa el enlace más reciente.</p>';});
A.accReenviar=()=>operation(async()=>{await accounts.resend(ACC?.correo||'');aviso('Si corresponde, te llegará un nuevo enlace. Revisa tu correo.')});
A.accConfirmar=()=>aviso('Abre el enlace que has recibido en tu correo.');
const nativeOnboarding=abrirOnb;
abrirOnb=function(){if(!sessionUser)return welcome();nativeOnboarding();if(S._onboarding&&S._onboarding.i<PASOS.length)O=structuredClone(S._onboarding);O.i=Math.max(1,O.i);pintaOnb()};
for(const name of ['onbSig','onbAtras','onbOp','onbChip','onbFondo','onbSwPal','onbPal']){const original=A[name];A[name]=(...args)=>{original(...args);if(O){S._onboarding=structuredClone(O);S.perfil={...S.perfil,...O.d}}else delete S._onboarding;guardar()};}
A.repetirOnb=()=>{delete S._onboarding;capa.innerHTML='';abrirOnb()};
const referenceOnboardingBack=A.onbAtras;
A.onbAtras=()=>{if(O?.i>1)referenceOnboardingBack()};
A.accPermitir=()=>{capa.querySelectorAll('.acceso:not(#acc)').forEach(e=>e.remove());abrirCorreo('entrar');$('#acErr').textContent='Puedes entrar con el correo y la contraseña de tu cuenta de Latido. El acceso desde su sesión abierta estará disponible más adelante.';};
A.accConectar=provider=>operation(async()=>{if(provider==='latido')return abrirConLatido();if(provider==='correo'){abrirRecuperar();$('#acR').value=S.cuenta.correo;return}await accounts.link(provider)});
A.accQuitar=provider=>confirmar('¿Quitar esta forma de entrar?','Este método pertenece a tu identidad compartida. Si usas Latido u otra app con ella, también afecta a su acceso.','Quitar',()=>operation(()=>accounts.unlink(provider==='correo'?'email':provider)));
A.accSalir=()=>confirmar('¿Cerrar sesión?','Tu progreso queda guardado en tu cuenta. Tendrás que entrar de nuevo para usar Diccio.','Cerrar sesión',()=>operation(async()=>{await persistence.flush();await accounts.logout();await persistence.logout();S=BASE();sessionUser=null;capa.innerHTML='';aplicarTema();navigate('/',true);aviso('Has cerrado sesión')}));
A.accDescargar=()=>operation(async()=>{
 await persistence.pull();
 const data={app:'Diccio de latido.ch',fecha:new Date().toISOString(),cuenta:sessionUser?{id:sessionUser.id,correo:sessionUser.email}:null,progreso:{...S,cuenta:undefined}};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='diccio-mis-datos.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
A.accEliminar=()=>confirmar('¿Eliminar tus datos de Diccio?','Se borrarán tus palabras, listas y progreso de Diccio. Se conservará la identidad de acceso compartida para no afectar a Latido u otras apps. No se puede deshacer.','Eliminar datos',()=>operation(async()=>{await accounts.request({action:'delete_data'},true);persistence.reset();await accounts.logout();await persistence.logout();S=BASE();sessionUser=null;capa.innerHTML='';navigate('/',true);aviso('Tus datos de Diccio se han eliminado')}));
A.borrar=()=>confirmar('¿Borrar todo tu progreso?','Se borrarán tus palabras, listas, rachas y ajustes de Diccio en este dispositivo y, con sesión, en tu cuenta.','Borrar todo',()=>operation(async()=>{const reset=accounts.session?await accounts.request({action:'delete_data'},true):{resetAt:Date.now()};const account=S.cuenta;persistence.reset();S=BASE();S._sync={resetAt:reset.resetAt,clocks:{},deleted:{lists:{},words:{}},events:{}};S.cuenta=account;guardar();capa.innerHTML='';navigate('/descubre');abrirOnb()}));
F.password=form=>operation(async()=>{const values=new FormData(form);if(values.get('password')!==values.get('repeat'))throw new Error('Las contraseñas no coinciden.');await accounts.password(values.get('password'));capa.innerHTML='';navigate('/yo');aviso('Contraseña guardada');},form.querySelector('[role=alert]'));
function resetPassword(){capa.innerHTML='';abrir(`${banda}${tb('Nueva contraseña')}<div class="cuerpo"><p>Si utilizas esta identidad en Latido u otra app, la nueva contraseña servirá también allí.</p><form data-f="password"><label class="campo">Contraseña<input class="inp" name="password" type="password" minlength="8" autocomplete="new-password" required></label><label class="campo">Repite la contraseña<input class="inp" name="repeat" type="password" minlength="8" autocomplete="new-password" required></label><p role="alert" class="ac-error"></p><button class="btn">Guardar contraseña</button></form></div>`,'acceso');}
// User-created words can be removed from their own details sheet.
const referenceInfo=hInfo;
hInfo=function(id){referenceInfo(id);if(S.propias.some(p=>p.id===id))hoja.querySelector('.panel')?.insertAdjacentHTML('beforeend',`<button class="btn sec" data-a="deleteWord" data-v="${esc(id)}" style="margin-top:12px">Eliminar esta palabra</button>`)};
A.deleteWord=id=>confirmar('¿Eliminar esta palabra?','Se quitará de tus listas y de tu progreso.','Eliminar palabra',()=>{S.propias=S.propias.filter(p=>p.id!==id);S.favs=S.favs.filter(x=>x!==id);S.hist=S.hist.filter(h=>h[0]!==id);S.listas.forEach(l=>l.ids=l.ids.filter(x=>x!==id));delete S.w[id];delete POR[id];guardar();cerrarHoja();refrescar()});
const nativeOwn=F.propia,nativeList=F.nuevaLista;
F.propia=form=>{const before=S.propias.length;nativeOwn(form);if(S.propias.length>before){const p=S.propias.at(-1),old=p.id;p.id='u'+crypto.randomUUID();delete POR[old];POR[p.id]=p;guardar();refrescar()}};
F.nuevaLista=form=>{const before=S.listas.length;nativeList(form);if(S.listas.length>before){S.listas.at(-1).id='l'+crypto.randomUUID();guardar()}};
const install=registerInstallation();
let offerThisVisit=true;
try{offerThisVisit=localStorage.getItem('diccio:install:offered')!=='1'}catch{}
function dismissInstallOffer(){offerThisVisit=false;$('#install-banner')?.remove()}
function renderInstallOffer(){
 const state=installationState(),existing=$('#install-banner');
 const eligible=sessionUser&&sessionReady&&S.onb&&!O&&!$('#onb')&&!capa.lastElementChild&&!hoja.classList.contains('on')&&!Q&&!T&&!state.installed&&offerThisVisit;
 if(!eligible){existing?.remove();return}
 let banner=existing;
 if(!banner){
  banner=document.createElement('aside');banner.id='install-banner';banner.className='install-banner';banner.setAttribute('aria-label','Instalar Diccio');
  banner.innerHTML=`<div class="install-heading"><img src="/marca/icon-192.png" alt="" width="48" height="48"><div><h2>Diccio, a un toque</h2><p>Añádela a tu pantalla de inicio y abre tus palabras como una app.</p></div></div><div class="install-actions"><button class="btn" data-a="installNative"></button><button class="btn sec" data-a="installLater">Ahora no</button></div>`;
  app.append(banner);try{localStorage.setItem('diccio:install:offered','1')}catch{}
 }
 const button=banner.querySelector('[data-a=installNative]'),label=state.busy?'Abriendo…':state.available?'Instalar':'Cómo instalar';
 if(button.textContent!==label)button.textContent=label;
 if(button.disabled!==state.busy)button.disabled=state.busy;
}
function installationGuide(){
 if($('#installation-guide'))return;
 const platform=installationPlatform(),state=installationState();
 const steps=platform.ios?[
  'Abre <b>diccio.latido.ch</b> en Safari.',
  'Pulsa <b>Compartir</b> (el cuadrado con una flecha hacia arriba). Si está dentro de <b>···</b>, abre primero ese menú.',
  'Busca <b>Añadir a pantalla de inicio</b>. Puede estar dentro de <b>Ver más</b>.',
  'Deja activado <b>Abrir como app web</b>, si aparece, y confirma con <b>Añadir</b>.'
 ]:platform.macSafari?[
  'Abre <b>diccio.latido.ch</b> en Safari.',
  'Pulsa <b>Compartir</b> en la barra de herramientas y elige <b>Añadir al Dock</b>.',
  'Confirma con <b>Añadir</b>. Después abre Diccio desde su icono.'
 ]:platform.android?[
  'Abre <b>diccio.latido.ch</b> en Chrome.',
  'Abre el menú de <b>tres puntos</b> y busca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.',
  'Confirma la instalación. Después abre Diccio desde su icono.'
 ]:[
  'Abre <b>diccio.latido.ch</b> en Chrome o Edge.',
  'Pulsa el <b>icono de instalación</b> de la barra de direcciones o abre el menú del navegador y busca <b>Instalar aplicación</b>.',
  'Confirma con <b>Instalar</b>. Si no aparece la opción, prueba con Chrome o Edge actualizados.'
 ];
 const video=platform.ios?`<details class="install-video"><summary>Ver el vídeo paso a paso</summary><p>El vídeo muestra Latido. Sigue estos pasos en <b>diccio.latido.ch</b> para añadir <b>Diccio</b>.</p><video data-src="/videos/install-ios.mp4" controls playsinline preload="none" aria-label="Vídeo de Latido: pasos para añadir Diccio a la pantalla de inicio"></video><p class="peque">Si no puedes ver el vídeo, sigue los pasos de arriba.</p></details>`:'';
 const guide=abrir(`${tb('Instalar Diccio')}<div class="cuerpo install-guide"><div class="heroc">${il('instalar')}<div><h1>Tus palabras, siempre a mano</h1><p>Añade Diccio a tu pantalla de inicio. Gratis y sin pasar por una tienda.</p></div></div>${state.installed?'<p class="install-note" role="status">Diccio ya está instalada en este dispositivo.</p>':`${platform.embedded?'<p class="install-note">Estás en el navegador de otra app. Abre su menú y elige abrir esta página en Safari o Chrome.</p>':''}<button class="btn" data-a="installNative" ${state.available?'':'hidden'}>Instalar Diccio</button><h2>${platform.ios?'En iPhone y iPad':platform.macSafari?'En Safari, en tu Mac':platform.android?'En Android':'En tu ordenador'}</h2><ol class="install-steps">${steps.map(step=>`<li>${step}</li>`).join('')}</ol>${video}`}<p data-install-status role="status"></p><button class="btn sec" data-a="cerrar">Entendido</button></div>`);
 guide.id='installation-guide';
}
async function installOrGuide(){
 const result=await install();
 if(result==='busy')return;
 dismissInstallOffer();
 if(result==='unavailable')return installationGuide();
 if(result==='installed')return aviso('Diccio ya está instalada en este dispositivo.');
 aviso(result==='accepted'?'El navegador está instalando Diccio.':'Puedes instalar Diccio más adelante desde Yo.');
}
abrirInstalar=installOrGuide;
A.installNative=installOrGuide;
A.installLater=dismissInstallOffer;
subscribeInstallation(()=>{
 renderInstallOffer();const guide=$('#installation-guide');if(!guide)return;
 const state=installationState(),button=guide.querySelector('[data-a=installNative]');
 if(button){button.hidden=!state.available||state.installed;button.disabled=state.busy}
 if(state.installed)guide.querySelector('[data-install-status]').textContent='Diccio ya está instalada. Ábrela desde su icono.';
});
document.addEventListener('toggle',event=>{
 const details=event.target;if(!details.matches?.('.install-video')||!details.open)return;
 const video=details.querySelector('video');if(!video.getAttribute('src')){video.src=video.dataset.src;video.load()}
},true);
window.addEventListener('popstate',()=>{if(!discoverBack.consume())route()});
window.addEventListener('online',()=>{document.querySelector('.offline')?.remove();persistence.flush()});
window.addEventListener('offline',()=>{if(!document.querySelector('.offline'))app.insertAdjacentHTML('beforeend','<span class="offline" role="status">Sin conexión · progreso en este dispositivo</span>')});
window.addEventListener('diccio:storage-error',()=>aviso('El dispositivo no permite guardar más datos. Descarga una copia desde Mi cuenta.'));
window.addEventListener('diccio:before-update',()=>guardar());
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(tVista);persistence.flush()}else if(tab==='descubre'){iVista=-1;enPalabra(Math.round(($('#feed')?.scrollTop||0)/($('#feed')?.clientHeight||1)))}});
window.addEventListener('focus',()=>{persistence.flush();persistence.pull()});
setInterval(()=>{if(!document.hidden)persistence.pull()},30000);
let activeLayer=null,returnFocus=null;
new MutationObserver(()=>{
 renderInstallOffer();
 syncStatusBar(app);
 const top=hoja.classList.contains('on')?hoja:capa.lastElementChild||$('#onb');
 const hideNav=!sessionUser||!sessionReady||!!O||!!$('#quiz,#tarj')||location.pathname==='/mi-cuenta'||!!capa.querySelector('.acceso');
 if($('#barra').hidden!==hideNav)$('#barra').hidden=hideNav;
 vista.inert=!!top;$('#barra').inert=!!top;
 [...capa.children].forEach(node=>node.inert=!!top&&node!==top);
 if(top===activeLayer)return;
 if(top){returnFocus=document.activeElement;top.setAttribute('role','dialog');top.setAttribute('aria-modal','true');top.setAttribute('aria-label',top.querySelector('h1,h2,h3')?.textContent||'Diccio');const focus=top.querySelector('input,button,a[href],[tabindex="0"]');focus?.focus({preventScroll:true});}
 else {if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});if(tab==='descubre'){iVista=-1;enPalabra(Math.round(($('#feed')?.scrollTop||0)/($('#feed')?.clientHeight||1)))}}
 activeLayer=top;
}).observe(app,{childList:true,subtree:true});
document.addEventListener('keydown',event=>{
 const tabs=event.target.closest('.ac-modo[role=tablist]');
 if(tabs&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const buttons=[...tabs.querySelectorAll('[role=tab]')],index=buttons.indexOf(event.target);const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();capa.querySelectorAll('.ac-modo [role=tab]')[next]?.focus();}
 const flash=event.target.closest('.cara[role=button]');if(flash&&['Enter',' '].includes(event.key)&&event.target===flash){event.preventDefault();A.girar()}
 if(event.key==='Tab'&&activeLayer){const nodes=[...activeLayer.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]')].filter(n=>!n.closest('[inert]')&&n.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}
});
// No account or tokens from the design are trusted or persisted as a real session.
cargar({});S.cuenta=null;S.propias.forEach(p=>{POR[p.id]=p});aplicarTema();
document.querySelectorAll('#barra .ico').forEach(s=>{s.innerHTML=ic(s.dataset.i)});
voces();if(TTS)try{speechSynthesis.onvoiceschanged=voces}catch{}
route();pantallaCarga();
if(navigator.onLine===false)window.dispatchEvent(new Event('offline'));
if(location.pathname.startsWith('/auth/'))capa.innerHTML='';
accounts.initialize().then(result=>{
 if(result==='recovery'){history.replaceState(null,'','/auth/restablecer');resetPassword()}
 else if(location.pathname.startsWith('/auth/')){capa.innerHTML='';abrirEntrar('entrar');if(result==='error')aviso('No se pudo confirmar el acceso. Vuelve a entrar o solicita otro enlace.');}
}).catch(()=>{sessionUser=null;S.cuenta=null;route();aviso('No se ha podido conectar con tu cuenta. Vuelve a intentarlo.');});
