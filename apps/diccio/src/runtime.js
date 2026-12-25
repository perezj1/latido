import './admin.css';
import {showAdminEntry, mountDashboard} from './admin.js';
import './route.css';
import swissRoute from './data/ruta-suiza.json';
import {visibleStage,stampStatus,swissHint,stageOpen,advanceSwiss,stamps,regionalRound} from './route.js';
import situationExtras from './data/descubre-situaciones.json';
import {discoverySituation} from './levels.js';
import IDS from './data/situation-ids.json';
import {isoWeek,weeklyTopic,optionCount} from './rewards.js';
import './rewards.css';
import G from './data/progreso.json';
import {wordState,correctDays,examGoal,adaptLevel,migrateLevel,applyAssessment,passExam,examWords,unlocked,earnMedals} from './rewards.js';
import {alternateTopics,discoveryOrder} from './rotation.js';
import {vocabularySources} from './vocabulary-sources.js';
import {checkSubscription,alertsEnabled,deliverLocal,toggleAlerts,remotePush,disableAlerts} from './daily-alerts.js';
import { guide } from './guide.js';
import { createDiscoverBack } from './discover-back.js';
import { wordLine, singleWord, esc, esCH, altTxt, lema, renderLema, renderTitle, noun as esSust, spoken, titleSize, sheetTitleSize, sheetSpeech, toggleExample } from './lema.js';
import { notificationIcon, chooseNotification, formatTime, notificationSettings, notificationTimes } from './notifications.js';
import { comparison, correctCount, obtenerReparto, recordCorrect } from './comparison.js';
import { topo } from './topography.js';
import { invite, shareMessage, whatsappUrl, emailUrl } from './share.js';
import { LEVELS, LEVEL_DESCRIPTIONS, learningLevel, studyPool, previousLevel, struggling } from './levels.js';
import { syncStatusBar } from './viewport.js';
import { createPronunciation } from './pronunciation.js';
import { canonicalPath, sectionPath, sectionForPath } from './navigation.js';
import { backgrounds as FONDOS, effectiveBackground } from './backgrounds.js';
import { photoStore, preparePhoto } from './photo.js';
import { chapterWords, eligible } from './game-rules.js';
import { observeTitles } from './fit.js';
import { contentAvailable } from './features.js';
import { selectorLabel, topicSelection, toggleAllTopics } from './topic-selection.js';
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
const TIPO={der:'masc.',die:'fem.',das:'neutro',v:'verbo',a:'adj.',i:'interjección',e:'otra',d:'adverbio'};


// Camino: un capítulo por tema, seis juegos cada uno (el último es el repaso).
const CAPITULOS=GAME.etapas.map(e=>({cat:e.tema,t:e.titulo,j:e.juegos}));

const MODOS=Object.fromEntries(GAME.juegos.map(g=>[g.id,{t:g.titulo,d:g.descripcion,il:({descubre:'tarjetas',repaso:'trofeo'}[g.id]||g.id),c:({significa:'sky',dice:'yel',articulo:'blu',hueco:'tur',escucha:'red',plural:'yel'}[g.id])}]));
const RETOS=Object.fromEntries(GAME.retos.map(r=>[r.id,{t:r.titulo,d:r.descripcion,il:r.id}]));

// ===== Iconos de línea (24×24) =====
const ICO={
 imagen:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 15.5l-4.6-4.6L7 19.5"/>',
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

// Sello de capítulo completado: borde perforado, anillo con la banda multicolor


const ESCENAS={
 suave(u,K=['#E6EDFF','#EEF3FF','#E3E9F6','#D7DFF0'],op=.2){let s=`<defs><linearGradient id="s${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K[0]}"/><stop offset="1" stop-color="${K[1]}"/></linearGradient><filter id="b${u}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="38"/></filter></defs><rect width="400" height="860" fill="url(#s${u})"/>`;
  s+=`<g filter="url(#b${u})" opacity="${op}">`+[[40,120,110,'#2CC4F4'],[370,290,130,'#4A76EF'],[20,610,120,'#FFC531'],[380,720,120,'#FF5A5F'],[200,450,90,'#1ED8BE']].map(([x,y,r,c])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')+'</g>';
  s+=`<path d="M-10 860V706l78-78 52 44 86-104 76 74 48-36 80 70v184z" fill="${K[2]}"/><path d="M-10 860V764l96-58 70 40 92-66 84 58 78-34v156z" fill="${K[3]}"/>`;
  return s},
 oscuro(u){return ESCENAS.suave(u,['#1A2034','#1A2440','#1B2132','#161B2A'],.26)},

};
let nEsc=0;
let photo=null;
function setPhoto(value){
 if(photo)URL.revokeObjectURL(photo.url);
 photo=value?{url:URL.createObjectURL(value.blob),light:value.light,temporary:value.temporary}:null;
}
const background=id=>effectiveBackground(id,photo);
function escena(id){
 const f=background(id);
 if(f.id==='foto')return `<img alt="" class="landscape" src="${photo.url}" data-sky="${f.sky}"><i class="landscape" style="background:${f.claro?'rgba(255,255,255,.10)':'rgba(0,0,0,.14)'}"></i>`;
 if(f.sky)return `<img alt="" class="landscape" src="/fondos/${f.id}.svg" data-sky="${f.sky}">${f.anim&&!S.aj.quieto&&!matchMedia('(prefers-reduced-motion: reduce)').matches?`<img alt="" class="landscape moving" src="/fondos/${f.id}-anim.svg">`:''}`;
 return `<svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ESCENAS[f.id]('e'+nEsc++)}</svg>`;
}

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
observeTitles(app);

// ===== estado (solo en este navegador) =====
const CLAVE='diccio-latido-v1';
const BASE=()=>({g:gBase(),v3:1,onb:0,pista:0,plus:false,test:0,cuenta:null,
 perfil:{nombre:'',metas:[],zona:'',nivel:'A0',dia:5,temas:['basicos','papeles'],suizo:'si',fondo:'suave',aviso:notificationSettings()},
 aj:{tema:'dia',estilo:'moderno',trad:true,color:true,auto:false,vel:.9},
 seguir:['basicos','papeles','suizo','helvetismos'],
 w:{},favs:[],listas:[{id:'repaso',n:'Para repasar',ids:[]}],propias:[],hist:[],
 dia:{f:'',vistas:[]},racha:{n:0,f:''},dias:[],camino:{},records:{},stats:{r:0,ok:0}});
let S=BASE();
function cargar(d){ d=persistence.load(d);
 let x=d&&typeof d==='object'&&!Array.isArray(d)?d:null;
 if(!x){try{x=JSON.parse(localStorage.getItem(CLAVE)||'null')}catch(e){}}
 if(x){const b=BASE();S=Object.assign(b,x);S.g={...gBase(),...x.g};S.perfil=Object.assign(BASE().perfil,x.perfil||{});migrateLevel(S);S.aj=Object.assign(BASE().aj,x.aj||{});if(!x.v3){S.v3=1;S.aj.tema='dia';S.aj.estilo='moderno'}}
}
function guardar(){ persistence.save(S); }


// ===== palabras =====
const PAL=WORDS.palabras.map(p=>({id:p.id,cat:p.tema,grammar:p.gramatica,tipo:p.tipo,w:p.palabra,ex:p.extra||'',ipa:guide(p.palabra),transcription:p.ipa||'',es:p.es,ej:p.ejemplo||'',ejEs:p.ejemploEs||'',niv:p.nivel,nota:p.nota||'',alt:p.enAlemania?'DE:'+p.enAlemania:p.estandar?'STD:'+p.estandar:''})); const POR=Object.fromEntries(PAL.map(p=>[p.id,p]));
const forma=p=>{const m=/\*([^*]+)\*/.exec(p.ej||'');return m?m[1]:p.w};
const ejHTML=p=>esc(p.ej).replace(/\*([^*]+)\*/,'<b>$1</b>');
const ejHueco=p=>esc(p.ej).replace(/\*([^*]+)\*/,'<span class="hueco"></span>');
const tipoTxt=p=>esSust(p)&&p.ex==='='?'plural':TIPO[p.tipo]||'';
const extra=p=>{if(esSust(p)){if(p.ex==='=')return'Solo se usa en plural';if(!p.ex)return '';if(p.ex==='—')return'Normalmente en singular';return'Plural: die '+p.ex}if(p.tipo==='v'&&p.ex)return'Pasado: '+p.ex;return''};
const BAND_DE='<svg class="bde" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="7" fill="#1A1A1A"/><rect y="6.6" width="30" height="6.8" fill="#DD1F26"/><rect y="13.3" width="30" height="6.7" fill="#FFCE00"/></svg>';
const studyWord=p=>`<span class="study">${renderTitle(p,S.aj.color)}<small lang="es">${esc(p.ipa||guide(p.w))}</small></span>`;
const lemaHTML=p=>renderLema(p,S.aj.color);
// Keep hidden IDs in stored progress, but count and show only active cards.
const visibles=ids=>ids.filter(id=>POR[id]);
const vistasActivas=()=>S.hist.filter(([id])=>POR[id]);
const propiasActivas=()=>S.propias.filter(p=>!/\s/.test(p.w));
const palabrasDe=c=>c==='propias'?propiasActivas():PAL.filter(CATS[c]?.v||(p=>p.cat===c||p.grammar===c));
const libre=c=>contentAvailable(CATS[c],S.plus);
const ws=id=>S.w[id]||(S.w[id]={v:0,ok:0,ko:0,c:0});
function pool(){const s=new Set();Object.keys(CATS).forEach(c=>{if(libre(c))palabrasDe(c).forEach(p=>s.add(p))});propiasActivas().forEach(p=>s.add(p));let a=[...s];if(S.perfil.suizo==='no')a=a.filter(p=>p.cat!=='suizo');return studyPool(a,nivJug())}
function practiceWords(topic){
 const words=palabrasDe(topic).filter(p=>S.perfil.suizo!=='no'||p.cat!=='suizo');
 return LEVELS.includes(topic)?words:studyPool(words,nivJug());
}
function poolFeed(bySituation=true){if(bySituation&&SITU[S.g.sit])return situationFeed(S.g.sit);const s=new Set();(S.seguir||[]).forEach(c=>{if(CATS[c]&&libre(c))palabrasDe(c).forEach(p=>s.add(p))});propiasActivas().forEach(p=>s.add(p));let a=[...s];if(S.perfil.suizo==='no')a=a.filter(p=>p.cat!=='suizo');if(a.length<12)pool().forEach(p=>{if(!a.includes(p))a.push(p)});return a}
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


// ===== avisos, hojas y pantallas =====
let tAviso;
function aviso(t){avisoEl.textContent=t;avisoEl.classList.add('on');clearTimeout(tAviso);tAviso=setTimeout(()=>avisoEl.classList.remove('on'),2300)}
function abrirHoja(html,centro){hoja.innerHTML=`<div class="velo" data-a="cerrarHoja"></div><div class="panel">${centro?'':'<div class="asa"></div>'}${html}</div>`;hoja.className='on'+(centro?' centro':'');hoja.dataset.tipo=''}
function cerrarHoja(){queueMicrotask(fiestas);const t=hoja.dataset.tipo;hoja.className='';hoja.innerHTML='';hoja.dataset.tipo='';if(t==='temas'&&temasCambio)refrescar()}
function abrir(html,cls=''){const d=document.createElement('section');d.className='pant '+cls;d.innerHTML=html;capa.appendChild(d);return d}
function cerrar(){const u=capa.lastElementChild;if(!u)return;if(u._alCerrar)u._alCerrar();u.remove();refSitu();refrescar();queueMicrotask(fiestas)}
const tb=(t,der)=>`<header class="tb"><button class="rb" data-a="cerrar" aria-label="Volver">${ic('atras')}</button><h2>${t}</h2>${der||'<span class="hueco"></span>'}</header>`;
let alConfirmar=null;
function confirmar(t,d,b,fn){alConfirmar=fn;abrirHoja(`<h3>${t}</h3><p class="mut" style="margin-top:8px">${d}</p><div class="dos"><button class="btn sec" data-a="cerrarHoja">Cancelar</button><button class="btn" style="background:var(--ko)" data-a="si">${b}</button></div>`,true)}

// ===== pestañas =====
let tab='descubre',subB='guardadas',temasCambio=false;
const VISTAS={descubre:vPalabras,juegos:vJuegosB,ruta:vRutaB,bolsillo:vBolsillo,yo:vYo};
const ALIAS={palabras:'descubre',temas:'descubre',camino:'ruta',juega:'juegos',practicar:'juegos',mochila:'bolsillo',perfil:'yo'};
const MONTAR={descubre:montarPalabras,ruta:montarCabRuta};
function irTab(t){clearTimeout(tVista);iVista=-1;t=ALIAS[t]||t;if(!VISTAS[t])t='descubre';tab=t;temasCambio=false;capa.innerHTML='';cerrarHoja();pararQuiz();pintar()}
function pintar(){
 app.classList.toggle('enfeed',tab==='descubre');
 const f=background(S.perfil.fondo);
 app.classList.toggle('fclaro',tab==='descubre'&&!!f.claro);
 document.querySelectorAll('#barra button').forEach(b=>{if(b.dataset.v===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 vista.innerHTML=VISTAS[tab]();
 if(MONTAR[tab])MONTAR[tab]();
}
function refrescar(){if(tab==='descubre'){if(temasCambio){temasCambio=false;pintar()}else actMeta();return}const sc=vista.querySelector('.scr');const y=sc?sc.scrollTop:0;pintar();const s2=vista.querySelector('.scr');if(s2)s2.scrollTop=y}
function aplicarTema(){app.classList.toggle('quieto',!!S.aj.quieto);app.classList.toggle('noche',S.aj.tema==='noche');app.classList.toggle('clasico',S.aj.estilo==='clasico');app.classList.toggle('mano',S.aj.estilo==='mano');syncStatusBar(app)}

// ===== Palabras: el feed =====
let pendingWords=[],cola=[],iVista=-1,tVista=null,diaP=null;
function palabraDelDia(base){const h=[...hoy()].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);const topics=[...new Set(base.map(p=>p.cat))].sort();const o=base.filter(p=>p.cat===topics[h%topics.length]).sort((a,b)=>a.id<b.id?-1:1);return o[Math.floor(h/topics.length)%o.length]}
function gamePool(mode){
 const selected=studyPool(poolFeed(false),nivJug());
 const playable=mode==='escucha'&&!vozDE?'significa':mode;
 return selected.some(p=>eligible(playable,p,!!vozDE))?selected:pool();
}
function rellenar(){
 if(!pendingWords.length){
  const base=studyPool(poolFeed(),nivJug());if(!base.length)return;
  const candidates=mezclar(base);
  if(!cola.length){
   const target=nivJug(),current=base.filter(p=>p.niv===target&&!S.w[p.id]?.v&&!(S.w[p.id]?.c>=3));
   if(current.length){
    const daily=palabraDelDia(current);
    candidates.splice(candidates.indexOf(daily),1);candidates.unshift(daily);
   }
  }
  pendingWords=discoveryOrder(candidates,nivJug(),S.w,cola,extraReview());
  // Refresh the mix before the previous level takes over the entire deck.
  const course=nivJug(),courseSize=base.filter(p=>!p.niv||p.niv===course).length;
  if(courseSize)pendingWords=pendingWords.slice(0,Math.ceil(courseSize*(extraReview()?2:1.25)));
  if(!cola.length)diaP=pendingWords[0];
 }
 cola.push(...pendingWords.splice(0,12));
}
const swissCorner=p=>esCH(p)?`<span class="esquina" role="img" aria-label="${p.cat==='suizo'?'Suizo alemán':'Palabra de Suiza'}" title="${p.cat==='suizo'?'Suizo alemán':'Palabra de Suiza'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z" fill="#fff"/></svg></span>`:'';
function tarjeta(p,i){
 const fs=titleSize(p);
 const enRep=S.listas[0].ids.includes(p.id),ex=extra(p);
 return `<section class="pal" data-i="${i}"><article class="pcard t2">
 ${swissCorner(p)}
 <div class="t2-top"><span></span>${i===0&&p===diaP?`<span class="chipdia">${ic('llama')} Palabra del día</span>`:'<span></span>'}<button class="mas2 mas" data-a="mas" data-v="${esc(p.id)}" aria-label="Más: ficha, listas y compartir">${ic('mas3')}</button></div>
 <h2 class="w" lang="de" style="--fs:${fs}px">${renderTitle(p,S.aj.color)}</h2>
 ${p.ipa?`<p class="ipa" lang="es">[${esc(p.ipa)}]</p>`:''}
 <p class="def"><i>(${tipoTxt(p)})</i> ${esc(p.es)}</p>
 ${ex?`<p class="ext" lang="de">${esc(ex)}</p>`:''}
 ${p.alt?`<span class="nch">${BAND_DE}${esc(altTxt(p))}</span>`:''}
 ${p.ej?`<p class="ej" id="ej-${i}" hidden><span lang="de">${ejHTML(p)}</span>${S.aj.trad&&p.ejEs?`<small>${esc(p.ejEs)}</small>`:''}</p>`:''}
 <div class="acc3">
  <button class="pron" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(spoken(p))}">${ic('alt')}<span>Escuchar</span></button>
  ${p.ej?`<button class="frase" data-a="frase" aria-expanded="false" aria-controls="ej-${i}" aria-label="Ver en una frase" title="Ver en una frase">${ic('comillas')}<span>Frase</span></button>`:''}
  <button class="mk ${enRep?'on':''}" data-a="marcar" data-v="${esc(p.id)}" aria-pressed="${enRep}">${ic('mochila')}<span>${enRep?'Guardada':'Guardar'}</span></button>
 </div></article></section>`;
}
function vPalabras(){
 const f=background(S.perfil.fondo);
 pendingWords=[];cola=[];iVista=-1;rellenar();
 return `<div class="fondo-${f.id} ${f.claro?'fclaro':'foscuro'}" style="position:absolute;inset:0">
 <div id="fondo">${escena(f.id)}</div>
 <div class="feed" id="feed" tabindex="-1">${cola.map(tarjeta).join('')}</div>
 <div class="feedtop">
  ${selPalabras()}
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
 <div class="stats" style="margin-top:0"><div><b>${pc}%</b><span>aciertos</span></div><div><b>${nivJug()}</b><span>en práctica</span></div><div><b>${visibles(S.listas[0].ids).length}</b><span>guardadas</span></div></div>
 <div class="dos"><button class="btn sec" data-a="ajDia">Cambiar objetivo</button><button class="btn" data-a="cerrarHoja">Seguir</button></div>`);
}
function hDia(){abrirHoja(`<h3>Tu objetivo diario</h3><p class="mut" style="margin-bottom:16px">¿Cuántas palabras nuevas quieres ver cada día?</p>${[[3,'Tranquilo'],[5,'Normal'],[10,'En serio'],[15,'A tope']].map(([n,t])=>`<button class="opt" data-a="ajDiaN" data-v="${n}" aria-pressed="${S.perfil.dia===n}"><div>${n} palabras<small>${t}</small></div><span class="ck">${ic('check')}</span></button>`).join('')}`)}
function hInfo(id){
 const p=POR[id];if(!p)return;const C=CATS[p.cat],ex=extra(p),saved=S.listas[0].ids.includes(id);
 const fs=sheetTitleSize(p.w),E=EST[estado(id)];
 abrirHoja(`<div class="fi">${swissCorner(p)}
 <div class="fi-cab">${esSust(p)?`<span class="art${S.aj.color?' '+p.tipo:''}" lang="de">${p.tipo}</span>`:''}<h3 class="fi-w word-line" lang="de" style="--sheet-size:${fs}px">${esc(p.w)}</h3>
 <button class="pron fi-pr" data-a="decir" data-v="${esc(id)}" aria-label="Escuchar ${esc(sheetSpeech(p))}">${ic('alt')}<span>${p.transcription?'['+esc(p.transcription)+']':'Escuchar'}</span></button>
 <p class="fi-es">${tipoTxt(p)?`<i>(${tipoTxt(p)})</i> `:''}${esc(p.es)}</p>
 <div class="fi-chips">${p.niv?`<span class="fi-chip">${esc(p.niv)}</span>`:''}${C?`<span class="fi-chip">${esc(C.t)}</span>`:''}${E?`<span class="fi-chip estado" style="--ec:${E.c}" role="img" title="${esc(E.h)}" aria-label="${esc(E.t)}. ${esc(E.h)}"><i></i>${E.t}</span>`:''}</div></div>
 ${ex||p.ej?`<div class="fi-det">${ex?`<div class="fi-f"><span>${esSust(p)?'Plural':p.tipo==='v'?'Pasado':'Forma'}</span><p lang="de">${esc(ex.replace(/^(Plural|Pasado): /,''))}</p></div>`:''}${p.ej?`<div class="fi-f"><span>Ejemplo</span><div><p lang="de">${ejHTML(p)}</p>${p.ejEs?`<small>${esc(p.ejEs)}</small>`:''}</div></div>`:''}</div>`:''}
 ${p.nota?`<div class="nota">${esc(p.nota)}</div>`:''}
 ${p.alt?`<div class="nota ch">${BAND_DE}<span>${esc(altTxt(p))}</span></div>`:''}</div>
 <div class="dos ficha-acc"><button class="btn sec" data-a="aLista" data-v="${esc(id)}">${ic('lista')} A una lista</button><button class="btn${saved?' sec':''}" data-a="marcar" data-v="${esc(id)}" data-hoja="1" aria-pressed="${saved}">${ic('mochila')} <span>${saved?'Guardada':'Guardar'}</span></button></div>`);
 hoja.dataset.tipo='info';hoja.dataset.id=id;
}
function hLista(id){
 abrirHoja(`<h3>Añadir a una lista</h3><p class="list-word" lang="de">${lemaHTML(POR[id])}</p><div style="margin-top:16px">${S.listas.map(l=>`<button class="opt" data-a="enLista" data-v="${esc(l.id+'|'+id)}" aria-pressed="${l.ids.includes(id)}"><div>${esc(nomLista(l))}<small>${visibles(l.ids).length} ${visibles(l.ids).length===1?'palabra':'palabras'}</small></div><span class="ck">${ic('check')}</span></button>`).join('')}</div>
 <form class="dos" data-f="nuevaLista" data-v="${esc(id)}" style="grid-template-columns:minmax(0,1fr) auto;margin-top:6px"><input class="inp" id="nl" placeholder="Nueva lista" maxlength="40" autocomplete="off" aria-label="Nombre de la nueva lista"><button class="btn peq">Crear</button></form>
 <button class="btn" data-a="cerrarHoja" style="margin-top:18px">Listo</button>`);
}
function hMas(id){
 const p=POR[id];if(!p)return;
 abrirHoja(`<h3 lang="de"${p.w.length>=20?' class="long-word"':''}>${lemaHTML(p)}</h3><p class="mut">${esc(p.es)}</p><div class="grupo" style="margin-top:16px">
 <button class="aj" data-a="info" data-v="${esc(id)}">${ic('info')}<div><b>Ver la ficha</b><small>Plural, ejemplo y notas</small></div>${ic('sig')}</button>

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
function marcarGuardar(id,on){
 document.querySelectorAll(`[data-a="marcar"][data-v="${CSS.escape(id)}"]`).forEach(b=>{
  b.setAttribute('aria-pressed',String(on));
  b.classList.toggle(b.dataset.hoja?'sec':'on',on);
  b.querySelector('span').textContent=on?'Guardada':'Guardar';
 });
 if(tab==='bolsillo')refrescar();
}

// ===== Temas =====
function tile(c,ancha){
 const C=CATS[c],n=practiceWords(c).length,lk=!libre(c),nivel=/^[ABC][12]$/.test(c);
 return `<button class="card tile ${ancha?'ancha':''}" data-a="cat" data-v="${c}">${ilCat(c)}${lk?`<span class="lock">${ic('candado')}</span>`:S.seguir.includes(c)?`<span class="sigo" title="En tus palabras">${ic('check')}</span>`:''}<b>${nivel?C.d:C.t}</b><small>${ancha?C.d:n+' palabras'}</small></button>`;
}
function abrirTemas(){
 abrir(`${tb('Temas',`<button class="rb" data-a="buscar" aria-label="Buscar palabras">${ic('lupa')}</button>`)}<div class="cuerpo">
 <p class="mut" style="margin:0 2px">Toca un tema para ver sus palabras o jugar con ellas. Los que llevan ${ic('check','mini-ck')} ya salen al deslizar.</p>
 ${SECCIONES.map(s=>`<h2 class="sec-t">${s.t}</h2><div class="${s.tres?'g3':'g2'}">${s.cats.map((c,i)=>tile(c,s.ancha&&i===0)).join('')}</div>`).join('')}
 </div>`);
}
const filaPal=p=>`<div class="lpal"><button style="flex:1;text-align:left" data-a="info" data-v="${esc(p.id)}"><b lang="de">${lemaHTML(p)}</b><span>${esc(p.es)}</span></button><button class="rb" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(spoken(p))}">${ic('alt')}</button></div>`;
function botonSeguir(c){const s=S.seguir.includes(c);return `<button class="btn peq sec" data-a="seguirCat" data-v="${c}" aria-pressed="${s}">${s?ic('check')+' Siguiendo':ic('mas')+' Seguir'}</button>`}
function abrirCat(c){
 const C=CATS[c],ps=practiceWords(c),lk=!libre(c);
 abrir(`${tb(C.v&&/^[ABC][12]$/.test(c)?'Nivel '+C.t:C.t)}<div class="cuerpo"><div class="heroc">${ilCat(c)}<div><h1>${/^[ABC][12]$/.test(c)?C.d:C.t}</h1><p>${C.d} · ${LEVELS.includes(c)?c:learningLevel(nivJug())} · ${ps.length} palabras</p></div></div>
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
 if(!t){r.innerHTML=`<p class="mut">Prueba con «Wohnung», «tren» o «Grüezi».</p>${vistasActivas().slice(0,8).map(h=>POR[h[0]]).filter(Boolean).map(filaPal).join('')}`;return}
 const res=[...PAL,...propiasActivas()].filter(p=>norm(p.w).includes(t)||norm(p.es).includes(t)).slice(0,50);
 r.innerHTML=res.length?res.map(filaPal).join(''):`<div class="vacio">${il('significa','')}<p>No encontramos «${esc(q)}». Puedes crearla tú y quedará en tu mochila.</p><button class="btn peq" data-a="nuevaPal" style="margin:14px auto 0">${ic('mas')} Añadir palabra</button></div>`;
}
function listaHTML(ids,ilu,vacio,extraB=''){
 const ps=ids.map(id=>POR[id]).filter(Boolean),v=esc(ps.map(p=>p.id).join('\u001f'));
 return ps.length?`<div class="acciones"><button class="btn peq" data-a="tarjIds" data-v="${v}">${ic('cartas')} Repasar</button><button class="btn peq sec" data-a="jugarIds" data-v="${v}">${ic('play')} Jugar</button>${extraB}</div>${ps.map(filaPal).join('')}`:`<div class="vacio">${il(ilu,'')}<p>${vacio}</p>${extraB?`<div class="acciones" style="justify-content:center;margin-top:14px">${extraB}</div>`:''}</div>`;
}
function pantallaLista(t,ids,ilu,vacio,extraB=''){return abrir(`${tb(t)}<div class="cuerpo">${listaHTML(ids,ilu,vacio,extraB)}</div>`)}

function abrirListas(){abrir(`${tb('Mis listas')}<div class="cuerpo" id="lls">${htmlListas()}</div>`)}
function htmlListas(){return S.listas.filter(l=>l.id!=='repaso').map(l=>`<button class="card fila" data-a="lista" data-v="${esc(l.id)}" style="margin-bottom:14px">${il('listas')}<div><b>${esc(l.n)}</b><span>${visibles(l.ids).length} ${visibles(l.ids).length===1?'palabra':'palabras'}</span></div>${ic('sig','ch')}</button>`).join('')+`<form class="dos" data-f="nuevaLista" style="grid-template-columns:minmax(0,1fr) auto"><input class="inp" id="nl" placeholder="Nombre de la nueva lista" maxlength="40" autocomplete="off" aria-label="Nombre de la nueva lista"><button class="btn peq">Crear</button></form>`}
function abrirLista(id){const l=S.listas.find(x=>x.id===id);if(!l)return;pantallaLista(nomLista(l),l.ids,'listas','Esta lista está vacía. Añade palabras desde la ficha de cada palabra.',l.id==='repaso'?'':`<button class="btn peq sec" data-a="borrarLista" data-v="${esc(l.id)}">${ic('papelera')} Borrar</button>`)}
const abrirPropias=()=>pantallaLista('Mis palabras',propiasActivas().map(p=>p.id),'propias','Añade las palabras que oigas en el trabajo, en la calle o en clase.',`<button class="btn peq" data-a="nuevaPal">${ic('mas')} Añadir palabra</button>`);
function htmlVistas(){
 const g={};vistasActivas().forEach(([id,t])=>{const d=fecha(new Date(t)),k=d===hoy()?'Hoy':d===ayer()?'Ayer':'Antes';(g[k]=g[k]||[]).push(id)});
 return vistasActivas().length?['Hoy','Ayer','Antes'].filter(k=>g[k]).map(k=>`<h2 class="etq">${k}</h2>${g[k].map(id=>POR[id]).filter(Boolean).map(filaPal).join('')}`).join(''):`<div class="vacio">${il('historial','')}<p>Las palabras que veas al deslizar aparecerán aquí.</p></div>`;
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
const ficha=(lado,swiss=rsFin())=>{
 const initial=inicialJugador();
 return `<span class="ficha ${lado}${swiss?' ch':''}" aria-hidden="true">${swiss?FCH:''}<b${swiss&&initial==='W'?' class="wide"':''}>${esc(initial)}</b><i style="background:${gradCursor()}"></i></span>`;
};
const PASO=124;
function vCamino(cab){
 let h='<div class="camino" id="cam">'+cab;
 CAPITULOS.forEach((C,ci)=>{
  const hechos=S.camino[ci]||0,ab=capAbierto(ci),N=C.j.length,H=N*PASO+20;
  const xs=C.j.map((_,i)=>Math.round(Math.sin((ci*N+i)*.95)*78)),pts=xs.map((x,i)=>`${170+x},${i*PASO+41}`);
  h+=`<div class="cap-h" data-n="${hechos}" data-t="${N}" data-ab="${ab?1:0}"><small>Etapa ${ci+1} ·${ic("pin")}${LUGARES[ci].n}</small><h2>${C.t}</h2>${!ab?`<span class="chip">${ic('candado')} Termina la etapa ${ci}</span>`:hechos>=N?`<span class="chip">${ic('check')} Postal conseguida</span>`:`<span class="cap-p" style="--cc:var(--${CATS[C.cat].c})"><i><b style="width:${Math.round(hechos/N*100)}%"></b></i>${hechos} de ${N}</span>`}</div>`;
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
   h+=`<div class="nodo ${est} ${tr?'trofeo':''}" style="left:${170+xs[i]}px;top:${i*PASO+(tr?2:8)}px;--ficha-left:${playerSide(xs,i)==='der'?(tr?74:58):-22}px">${est==='ahora'?ficha(playerSide(xs,i)):''}<button class="disco" data-a="nodo" data-v="${ci}|${i}" aria-label="${esc(tr?"Postal de "+LUGARES[ci].n:MODOS[m].t)}${est==='cerrado'?', bloqueado':est==='hecho'?', hecho':est==='ahora'?', te toca':''}">${GLIFO[m]()}${est==='hecho'?`<span class="hecho-m">${ic('check')}</span>`:''}</button><span class="nom ${caption}" aria-hidden="true">${esc(tr?"Postal de "+LUGARES[ci].n:MODOS[m].t)}</span></div>`});
  h+='</div>';
 });
 h+='</div>';
 const a=actual();
 if(!a)return h+rsSigFin();
 const [ci,i]=a,C=CAPITULOS[ci],tit=MODOS[C.j[i]].t;
 return h+sigPill({cc:`var(--${CATS[C.cat].c})`,num:ci+1,n:i,t:C.j.length,sup:`Etapa ${ci+1} ·${ic('pin')}${LUGARES[ci].n}`,tit,a:'nodo',v:ci+'|'+i,al:`Jugar: ${tit}, etapa ${ci+1}, juego ${i+1} de ${C.j.length}`});
}
function jugarNodo(ci,i){
 const C=CAPITULOS[ci],m=C.j[i],ps=discoveryOrder(mezclar(chapterWords(PAL,C.cat,nivJug())),nivJug(),S.w,[],extraReview());
 if(m==='descubre')return abrirTarjetas(ps,{titulo:C.t,cap:[ci,i],orden:1});
 nuevaPartida({modo:m==='repaso'?'mezcla':m,pool:ps,targetLevel:nivJug(),n:m==='repaso'?10:8,vidas:3,cap:[ci,i]});
}


// ===== Navegación versión B =====
const JUEGOS6=['significa','dice','articulo','hueco','escucha','plural'],RETO_C={reloj:'60 segundos',racha:'Hasta el primer fallo',cero:'15 sin fallar'};
function vJuegosB(){
 const P=S.perfil,rep=paraRepasar().length,fal=fallos().length;
 return `<div class="scr juegosV"><header class="cab"><h1>Juega</h1><span class="chip">${ic('llama')} ${racha()}</span></header>${htmlWeekly()}
 <button class="card rapida" data-a="modo" data-v="mezcla"><div><small>Partida rápida</small><b>Aleatorio</b><span>10 preguntas con modo aleatorio</span></div><span class="play">${ic('play')}</span></button>
 <div class="juegosB">${JUEGOS6.map(m=>`<button class="jb" data-a="modo" data-v="${m}" style="--c:var(--${m==='plural'?'sky':MODOS[m].c})">${il(MODOS[m].il)}<b>${MODOS[m].t}</b><small>${MODOS[m].d}</small></button>`).join('')}</div>
 <h2 class="etq">Retos</h2>
 <div class="retosB">${Object.entries(RETOS).map(([k,r])=>`<button class="card" data-a="reto" data-v="${k}">${il(r.il)}<b>${r.t}</b><small>${S.records[k]?'Récord: '+S.records[k]:RETO_C[k]||r.d}</small></button>`).join('')}</div>
 <h2 class="etq">Practica</h2>
 <div class="g2"><button class="card tile" data-a="tarjetas">${il('tarjetas')}<b>Tarjetas</b><small>${rep?rep+' por repasar':'Repasa a tu ritmo'}</small></button>
 <button class="card tile" data-a="fallos">${il('significa')}<b>Tus fallos</b><small>${fal?fal+(fal===1?' se te resiste':' se te resisten'):'Sin fallos todavía'}</small></button></div>
 <div class="grupo" style="margin-top:14px">${filaSitus()}<button class="aj" data-a="explorar">${il('basicos','mi')}<div><b>Juega con un tema</b><small>Vivienda, trabajo, salud…</small></div>${ic('sig')}</button>
 <button class="aj" data-a="test">${il('test','mi')}<div><b>${S.test?'Repetir el test de nivel':'Test de nivel'}</b><small>${S.test?'Practicas '+nivJug():'24 preguntas de A1 a C2'}</small></div>${ic('sig')}</button>
 <button class="aj" data-a="testCompleto">${il('test','mi')}<div><b>Evaluación ampliada</b><small>48 preguntas de A1 a C2 · En los dos idiomas</small></div>${ic('sig')}</button></div></div>`;
}
let subR='ruta';
try{if(localStorage.getItem('diccio.route')==='suiza')subR='suiza'}catch{}
const etbarHTML=()=>'<div class="etbar" id="etbar" aria-hidden="true"><small>&nbsp;</small><b>&nbsp;</b></div>';
function cabRuta(){
 return `<header class="cab consub"><h1>Ruta</h1><span class="chip">${ic('llama')} ${racha()}</span><div class="subtabs" role="tablist" aria-label="Rutas">${[['ruta','Tu ruta'],['suiza','Ruta suiza']].map(([k,t])=>`<button role="tab" aria-selected="${subR===k}" data-a="subR" data-v="${k}">${k==='suiza'?'<i class="rs-cruz" aria-hidden="true"></i>':''}${t}</button>`).join('')}</div>${etbarHTML()}</header>`;
}
const rsSigFin=()=>sigPill({cc:'var(--red)',ic:'<i class="rs-cruz"></i>',sup:'Ruta completada',tit:'Sigue con la Ruta suiza',a:'subR',v:'suiza',btn:'Ver'});
function sigPill(o){const r=15,L=2*Math.PI*r;
 return `<div class="siguiente sig2" style="--cc:${o.cc}"><span class="etr${o.ic?' eic':''}" aria-hidden="true">${o.ic?'':`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="${r}" class="etr-f"/>${o.n?`<circle cx="18" cy="18" r="${r}" class="etr-p" stroke-dasharray="${o.n/o.t*L} ${L}"/>`:''}</svg>`}<b>${o.ic||o.num}</b></span><div class="ett"><small>${o.sup}</small><b>${o.tit}</b></div>${o.a?`<button class="btn peq" data-a="${o.a}" data-v="${o.v}"${o.al?` aria-label="${esc(o.al)}"`:''}>${o.btn||'Jugar'}</button>`:''}</div>`}
function montarCabRuta(){
 const cam=$('#cam'),cab=cam&&cam.querySelector('.cab'),bar=$('#etbar');if(!cam||!cab||!bar)return;
 const caps=[...cam.querySelectorAll('.cap-h')],sa=parseFloat(getComputedStyle(cab).getPropertyValue('--route-safe-top'))||0;
 if(subR==='ruta'||Object.keys(S.g.rs||{}).length){
  const node=cam.querySelector('.nodo.ahora');
  if(node)cam.scrollTop=node.getBoundingClientRect().top-cam.getBoundingClientRect().top+(node.offsetHeight-cam.clientHeight)/2;
 }
 cab.addEventListener('focusin',()=>{cab.classList.remove('oculta');acc=0});
 cab.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  A.subR(event.key==='Home'?'ruta':event.key==='End'?'suiza':subR==='ruta'?'suiza':'ruta');
 });
 let last=cam.scrollTop,acc=0,clave='',raf=0;
 const pinta=()=>{raf=0;
  const st=Math.max(0,cam.scrollTop),dy=st-last;last=st;
  if(st<=0){cab.classList.remove('oculta');acc=0}
  else if(dy){acc=(acc>0)===(dy>0)?acc+dy:dy;if(acc>28)cab.classList.add('oculta');else if(acc<-28)cab.classList.remove('oculta')}
  // la etapa que se ve: la última cuyo título ya ha pasado por debajo de la barra (donde va a quedar, no donde está a media animación)
  const top=cam.getBoundingClientRect().top,lim=top+(cab.classList.contains('oculta')?sa+bar.offsetHeight:cab.offsetHeight);

  const c=visibleStage(caps.map(h=>({top:h.getBoundingClientRect().top,bottom:h.querySelector('h2').getBoundingClientRect().bottom})),lim);
  bar.classList.toggle('on',c>=0);if(c<0)return;
  const h=caps[c],n=+h.dataset.n,t=+h.dataset.t,ab=h.dataset.ab==='1',k=c+'|'+n+'|'+ab;if(k===clave)return;clave=k;
  const cc=(h.nextElementSibling&&h.nextElementSibling.style.getPropertyValue('--cc'))||'var(--lat)',fin=ab&&n>=t;
  bar.style.setProperty('--cc',cc);
  bar.innerHTML=`<small>${h.querySelector('small').innerHTML} · ${!ab?'Cerrada':fin?'Hecha':n+' de '+t}</small><b>${esc(h.querySelector('h2').textContent)}</b><i class="etl"><i style="width:${ab?Math.round(n/t*100):0}%"></i></i>`;
 };
 cam.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(pinta)},{passive:true});
 pinta();
}
function vRutaB(){return subR==='suiza'?vCaminoS(cabRuta()):vCamino(cabRuta())}
const RS=swissRoute.etapas.map(e=>({n:e.nombre,l:e.lugar,t:e.titulo,c:e.color,j:e.juegos,w:e.palabras,blocks:e.bloques,d:e.dato,svg:e.sello}));
const rsHecha=ci=>stampStatus(S.g,ci)==='earned';
const rsN=()=>stamps(S.g);
const rsFin=()=>rsN()===RS.length;
const rsAbierta=()=>S.g.niv.includes('B1');
const rsAb=ci=>stageOpen(S.g,ci);
function rsActual(){
 const ci=RS.findIndex((_,i)=>!rsHecha(i));
 return ci>=0&&rsAb(ci)?[ci,S.g.rs?.[ci]||0]:null;
}
function jugarSuiza(ci,i){
 if(!rsAb(ci))return aviso(!rsAbierta()?'Se abre con el verde (B1)':'Termina primero la etapa '+ci);
 if(i>(S.g.rs?.[ci]||0))return aviso('Termina primero el juego anterior');
 const e=RS[ci],m=e.j[i],ps=regionalRound(e.w.map(id=>POR[id]),e.j,i,S.w),rs=[ci,i];
 if(m==='descubre')return abrirTarjetas(ps,{titulo:e.t,rs,orden:1});
 nuevaPartida({modo:m==='repaso'?'mezcla':m,pool:ps,n:m==='repaso'?10:8,vidas:3,rs});
}
function regionalCards(ci){
 if(!rsAb(ci))return;
 const e=RS[ci];
 abrirHoja(`<h3>Palabras de ${esc(e.l)}</h3><p class="mut">Elige un bloque para repasar con tarjetas. Las formas del suizo alemán pueden variar según la zona.</p>
 <div class="grupo rs-blocks">${e.blocks.map((name,i)=>{
  const words=e.w.slice(i*10,i*10+10).map(id=>POR[id]);
  return `<button class="aj" data-a="rsCards" data-v="${ci}|${i}"><div><b>${esc(name)}</b><small>${sabesDe(words)} de ${words.length} aprendidas</small></div>${ic('sig')}</button>`;
 }).join('')}</div>`);
}
function rsAvanza(pair){
 FIESTAS.unshift(...advanceSwiss(S.g,pair));
}
function selloSVG(ci){return `<img src="/${RS[ci].svg}" alt="">`}
const FCH='<span class="fch" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z" fill="#fff"/></svg></span>';
const fichaCH=()=>ficha('fija xl',true);
// t: 'm' (pasaporte), '' (normal) o 'xl' (celebración); on: conseguido o no
function sello(ci,t,on=true){return `<span class="schw ${t||''}"><span class="sch${on?'':' off'}" role="img" aria-label="${on?'Sello de '+esc(RS[ci].n):'Sello de '+esc(RS[ci].n)+', por conseguir'}">${selloSVG(ci)}</span>${on||t==='m'?'':`<span class="sch-lock">${ic('candado')}</span>`}</span>`}
function rsReq(){
 const sinTest=!S.test&&!S.g.niv.length;
 const txt=swissHint(S.g,S.test);
 return `<div class="card rs-req"><b>Etapas 2 a 6: con el verde (B1)</b>${txt?`<p>${txt}</p>`:''}
 <div class="nivs rs-nivs" aria-label="Colores que necesitas">${['A1','A2','B1'].map(x=>{const on=S.g.niv.includes(x);return `<span class="${on?'on':''}"><i style="${on?'background:'+NIVCOL[x]:''}"></i>${x}</span>`}).join('')}</div>
 ${sinTest?`<button class="btn peq" data-a="test">Haz el test de nivel</button>`:`<button class="btn peq sec" data-a="tab" data-v="yo">Ver tu nivel</button>`}
 </div>`;
}
function rsPasaporte(){
 const slots=RS.map((e,ci)=>{
  const state=stampStatus(S.g,ci),label='Sello de '+esc(e.n);
  if(state==='earned')return `<button class="rs-s on" data-a="selloVer" data-v="${ci}" aria-label="${label}">${sello(ci,'m')}</button>`;
  const next=state==='next';
  return `<span class="rs-s vacio${next?' act':''}" style="--cc:var(--${e.c})" role="img" aria-label="${label}, ${next?'el siguiente':'por conseguir'}"><b>${ci+1}</b><small>${esc(e.n)}</small></span>`;
 });
 return `<div class="rs-pas"><div class="rs-pas-h"><b>Tus sellos</b><span><b>${rsN()}</b> de ${RS.length}</span></div><div class="rs-pas-r">${slots.join('')}</div></div>`;
}
function vCaminoS(cab){
 const P=S.g.rs||{},ab=rsAbierta();
 let h=`<div class="camino rs" id="cam">${cab}<div class="rs-top">${rsPasaporte()}${ab?'':rsReq()}</div>`;
 RS.forEach((E,ci)=>{
  const hechos=P[ci]||0,abierta=rsAb(ci),N=E.j.length,H=N*PASO+20;
  const xs=E.j.map((_,i)=>Math.round(Math.sin((ci*N+i+3)*.95)*78)),pts=xs.map((x,i)=>`${170+x},${i*PASO+41}`);
  const chip=!abierta?`<span class="chip">${ic('candado')} ${ci&&!ab?'Se abre con el verde (B1)':'Termina la etapa '+ci}</span>`:hechos>=N?`<span class="chip">${ic('check')} Sello conseguido</span>`:`<span class="cap-p" style="--cc:var(--${E.c})"><i><b style="width:${Math.round(hechos/N*100)}%"></b></i>${hechos} de ${N}</span>`;
  h+=`<div class="cap-h" data-n="${hechos}" data-t="${N}" data-ab="${abierta?1:0}"><small>Etapa ${ci+1} ·${ic('pin')}${E.l}</small><h2>${E.t}</h2>${chip}${abierta?`<button class="rs-words" data-a="rsWords" data-v="${ci}" aria-label="Repasar las ${E.w.length} palabras de ${esc(E.l)}">${E.w.length} palabras ${ic('sig')}</button>`:''}</div>`;
  h+=`<div class="ruta" style="height:${H}px;--cc:var(--${E.c})"><div class="mapa">${topo(ci+11,H)}</div><svg class="linea" viewBox="0 0 340 ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="var(--ruta)" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round"/>${abierta&&hechos>0?`<polyline points="${pts.slice(0,Math.min(hechos,N-1)+1).join(' ')}" fill="none" stroke="var(--cc)" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round"/>`:''}</svg>`;
  h+=`<div class="deco rs-deco" style="top:${Math.round(H/2-60)}px;${xs[2]+xs[3]>0?'left:10px;--rot:-7deg':'right:10px;--rot:6deg'}">${sello(ci,'',rsHecha(ci))}</div>`;
  E.j.forEach((m,i)=>{const est=!abierta?'cerrado':i<hechos?'hecho':i===hechos?'ahora':'cerrado',tr=i===N-1;
   h+=`<div class="nodo ${est} ${tr?'trofeo':''}" style="left:${170+xs[i]}px;top:${i*PASO+(tr?2:8)}px;--ficha-left:${playerSide(xs,i)==='der'?(tr?74:58):-22}px">${est==='ahora'?ficha((i?xs[i-1]:xs[i+1]??0)<xs[i]?'der':'izq'):''}<button class="disco" data-a="nodoS" data-v="${ci}|${i}" aria-label="${esc(tr?'Sello de '+E.n:MODOS[m].t)}${est==='cerrado'?', bloqueado':est==='hecho'?', hecho':est==='ahora'?', te toca':''}">${GLIFO[m]()}${est==='hecho'?`<span class="hecho-m">${ic('check')}</span>`:''}</button><span class="nom" aria-hidden="true">${tr?'Sello de '+esc(E.n):MODOS[m].t}</span></div>`;
  });
  h+='</div>';
 });
 h+=`<div class="rs-meta"><div class="f-ficha">${fichaCH()}</div><b>${rsFin()?'Tu ficha ya es suiza':'Meta: tu ficha suiza'}</b><span>${rsFin()?'Lleva la esquina roja con la cruz, como las palabras de Suiza.':'Termina las 6 etapas y tu ficha gana la esquina roja con la cruz, como las palabras de Suiza. Y la medalla Chuchichäschtli.'}</span></div></div>`;
 const a=rsActual();
 if(a){const[ci,i]=a,E=RS[ci],tit=i===E.j.length-1?'Completa la etapa':MODOS[E.j[i]].t;h+=sigPill({cc:`var(--${E.c})`,num:ci+1,n:i,t:E.j.length,sup:`Etapa ${ci+1} ·${ic('pin')}${E.l}`,tit,a:'nodoS',v:ci+'|'+i,al:`Jugar: ${tit}, Ruta suiza, etapa ${ci+1}, juego ${i+1} de ${E.j.length}`})}
 else if(rsFin())h+=sigPill({cc:'var(--red)',ic:ic('check'),sup:'Ruta suiza completada',tit:'Tu ficha ya es suiza'});
 else h+=sigPill({cc:'var(--soft)',ic:ic('candado'),sup:'Etapa 1 completada',tit:'El resto, con el verde (B1)'});
 return h;
}



// ===== Bolsillo: todo lo tuyo =====
function vBolsillo(){
 const L=S.listas.find(x=>x.id==='repaso')||{ids:[]};
 const B=[['guardadas','Guardadas',visibles(L.ids).length,'mochila'],['chuletas','Chuletas',chuletas().length,'nota'],['listas','Listas',S.listas.length-1,'lista'],['mias','Creadas',propiasActivas().length,'lapiz'],['vistas','Vistas',vistasActivas().length,'ojo']];
 let c='';
 if(subB==='guardadas')c=listaHTML(L.ids,'tarjetas','Toca «Guardar» en una palabra y la tendrás aquí para repasarla.');

 else if(subB==='chuletas')c=htmlChuletas();
 else if(subB==='listas')c=`<p class="mut" style="margin:6px 2px 14px">Agrupa palabras a tu manera: «Trabajo», «Médico», «Examen»…</p><div id="lls">${htmlListas()}</div>`;
 else if(subB==='mias')c=listaHTML(propiasActivas().map(p=>p.id),'propias','Añade las palabras que oigas en el trabajo, en la calle o en clase.',`<button class="btn peq" data-a="nuevaPal">${ic('mas')} Añadir palabra</button>`);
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
 cand=cand.filter(p=>p.tipo!=='d'); if(!cand.length)cand=PAL.filter(p=>p.tipo==='v'); if(Q.orden)p=Q.orden[Q.i];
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
function siguiente(){if(!Q)return;if(terminada())return fin();Q.p=preguntar();Q.resp=0;pintaQuiz();if(Q.p.modo==='escucha'){const current=Q.p;setTimeout(()=>{if(Q?.p===current&&!Q.resp&&$('#quiz'))decir(spoken(current.w))},300)}}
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
 else pr=`<p class="q" ${q.de?'lang="de"':''}>${q.de?studyWord(q.art?{...q.w,tipo:null}:q.w):singleWord(q.main)}</p>${q.sub?`<span class="sub">${esc(q.sub)}</span>`:''}`;
 const dos=!q.art&&q.ops.length===4&&q.ops.every(o=>String(o).length<=18);
 el.innerHTML=`<div class="qtop"><button class="rb" data-a="cerrar" aria-label="Salir del juego">${ic('x')}</button><div class="pbar"><b style="width:${prog}%"></b></div>${tot?`<span class="cnt">${Math.min(Q.i+1,tot)}/${tot}</span>`:''}${der}</div>
 <span class="modo">${Q.titulo||(Q.test?'Test de nivel':M.t)}</span>
 <div class="prompt">${pr}</div>
 <div class="ops ${q.art?'tres':dos?'dos':''}">${q.ops.map((o,k)=>`<button class="op ${q.art?o:''}" data-a="resp" data-v="${k}" ${q.opsDe||q.art?'lang="de"':''}>${q.lemmas?.has(o)?studyWord(q.lemmas.get(o)):q.modo==='plural'&&o.startsWith('die ')?studyWord({tipo:'die',w:o.slice(4)}):singleWord(o)}</button>`).join('')}</div>`;
}
function responder(k){
 if(!Q||Q.resp||Q.fin)return;const q=Q.p,bien=q.ops[k]===q.ok;Q.resp=1;
 document.querySelectorAll('#quiz .op').forEach((b,j)=>{if(q.ops[j]===q.ok){b.classList.add('ok');b.insertAdjacentHTML('afterbegin',ic('check'))}else if(j===k){b.classList.add('ko');b.insertAdjacentHTML('afterbegin',ic('x'))}else b.classList.add('off')});
 const h=$('#quiz .hueco');if(h){h.textContent=q.ok;h.style.borderBottomColor='var(--ok)'}
 const w=ws(q.w.id);S.stats.r++;Q.res.push(bien);
 if(bien){Q.ok++;S.stats.ok++;w.ok++;w.d=correctDays(w.d,[hoy()]);recordCorrect(w,q);w.c=Math.min(5,w.c+1)}
 else{w.ko++;w.c=0;Q.fallos.push(q.w.id);if(Q.reto==='racha')Q.fallo=1;else if(Q.reto!=='reloj'&&!Q.test)Q.vidas--}
 persistence.answer(q.w.id,bien,q.modo); guardar();Q.i++;
 const v=$('#quiz .vidas');if(v)v.innerHTML=vidasHTML();
 if(Q.reto==='reloj'||Q.test||(Q.reto==='racha'&&bien)){const label=bien?'Correcto: ':'La respuesta era: ';
  aviso(label+q.ok);
  if(q.opsDe||!/\s/.test(q.ok))avisoEl.innerHTML=label+wordLine(q.ok);
  const game=Q;setTimeout(()=>{if(Q===game&&!game.fin)siguiente()},bien?450:900);return}
 feedback(bien);
}
function feedback(bien){
 const q=Q.p,p=q.w,el=$('#quiz');
 el.insertAdjacentHTML('beforeend',`<div class="fb ${bien?'':'mal'}" role="status"><div class="r"><i>${ic(bien?'check':'x')}</i>${bien?elegir(['¡Correcto!','¡Muy bien!','¡Eso es!','¡Genial!']):'Casi. La buena era esta:'}</div>
 <div class="pw" lang="de"><button class="answer-word" data-a="info" data-v="${esc(p.id)}" aria-label="Ver la ficha de ${esc(p.w)}">${studyWord(p)}</button><button class="rb" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(spoken(p))}">${ic('alt')}</button></div>
 <p><b>Significa:</b> ${esc(p.es)}${q.modo==='plural'?` · <b>Plural:</b> <span lang="de">die ${esc(p.ex)}</span>`:''}${p.ej?`<br><span class="mut" lang="de">${ejHTML(p)}</span>`:''}</p>
 <button class="btn" data-a="sigQ">${terminada()?'Ver resultado':'Siguiente'}</button></div>`);
 const b=$('#quiz .fb .btn');if(b)b.focus({preventScroll:true});
}
function fin(){
 if(!Q||Q.fin)return;Q.fin=1;clearInterval(Q.tim);const el=$('#quiz');if(!el)return;
 if(Q.test){juegoFin(false);return finTest()}
 const tot=Q.res.length,pc=tot?Math.round(Q.ok/tot*100):0,sin=Q.vidas<=0;
 let tit=pc===100&&tot?'¡Perfecto!':pc>=70?'¡Muy bien!':'¡Buen trabajo!',sub=Q.cap||Q.rs?'Juego completado':'Has terminado la ronda',ilu='trofeo';
 if(Q.reto){const prev=S.records[Q.reto]||0;if(Q.ok>prev){S.records[Q.reto]=Q.ok;sub='¡Nuevo récord!'}else sub=RETOS[Q.reto].t+': '+Q.ok+(Q.ok===1?' acierto':' aciertos');ilu=RETOS[Q.reto].il}
 if(sin&&!Q.reto){tit='Te has quedado sin vidas';sub='No pasa nada: cada fallo es una palabra que ya conoces un poco más.';ilu='cero'}else if(Q.reto&&(sin||Q.fallo))tit='Fin del reto';

 if(Q.rs&&!sin)rsAvanza(Q.rs);
 if(Q.cap&&!sin){const[ci,i]=Q.cap;if((S.camino[ci]||0)<=i){S.camino[ci]=i+1;if(i+1>=CAPITULOS[ci].j.length)postal(ci)}}
 const special=juegoFin(sin);
 if(special)({tit,sub,ilu}=special);
 const replay=!special&&(sin||!(Q.cap||Q.rs));
 const fall=[...new Set(Q.fallos)].map(id=>POR[id]).filter(Boolean);
 el.innerHTML=`<div class="fin">${il(ilu)}<h1>${tit}</h1><p class="mut">${sub}</p>
 <div class="cifras"><div><b>${Q.ok}</b><span>aciertos</span></div><div><b>${pc}%</b><span>precisión</span></div><div><b>${Q.reto?(S.records[Q.reto]||0):racha()}</b><span>${Q.reto?'récord':'días de racha'}</span></div></div>
 ${fall.length?`<div class="fallos"><h2 class="etq" style="margin-top:0">Para repasar</h2>${fall.map(filaPal).join('')}</div>`:''}
 <div style="margin-top:auto;display:grid;gap:12px">${replay?`<button class="btn" data-a="otra">${sin?'Reintentar':'Otra ronda'}</button>`:''}<button class="btn ${replay?'sec':''}" data-a="finQ">${(Q.cap||Q.rs)&&!sin?'Continuar':'Terminar'}</button></div></div>`;
}
const DESC_NIVEL=LEVEL_DESCRIPTIONS;
function abrirTest(previous=[],perLevel=4){
 const used=new Set(previous.map(p=>p.id));
 const orden=buildLevelTest(PAL.filter(p=>!used.has(p.id)),Math.random,perLevel);
 if(orden.length!==LEVELS.length*perLevel)return aviso('Faltan palabras para completar el test. Vuelve a intentarlo.');
 nuevaPartida({modo:'significa',pool:orden,orden,vidas:99,test:1,perLevel});
}
const listaColores=a=>{const t=a.map(x=>'el '+NIVNOM[x]);return t.length>1?t.slice(0,-1).join(', ')+' y '+t[t.length-1]:t[0]};
function aplicarNivel(n){
 const gained=applyAssessment(S,n);NOTI_P=null;
 if(SITU[S.g.week?.id]?.n>nivJug())delete S.g.week;
 temasCambio=true;guardar();repAj();
 if(!gained.length)return '';
 const cols=listaColores(gained);
 fiesta({k:'nivel',n,cols:gained.length>1?cols:''},true);
 return `<p class="mut" style="margin-top:8px">Tu cursor gana ${cols}.</p>`;
}
function finTest(){
 avisoEl.classList.remove('on');
 const r=Q.res,k=Q.perLevel,blocks=LEVELS.map((level,i)=>[level,r.slice(i*k,(i+1)*k).filter(Boolean).length]);
 const n=levelFromAnswers(r,k);
 Q.nivel=n;const ant=nivActual(),mas=aplicarNivel(n);
 const result=ant&&n<ant?'Conservas tu nivel '+ant+' y todos tus colores.':nivActual()?'Dominas hasta '+nivActual()+'.':'Empiezas desde cero.';
 $('#quiz').innerHTML=`<div class="fin assessment-result">${IL[n==='A0'?'A1':n]?il(n==='A0'?'test':n):il('test')}<h1>${result}</h1><p class="mut">${courseMessage()} ${DESC_NIVEL[nivJug()]}</p><p class="mut assessment-note">${ant&&n<ant?'Resultado de hoy: '+(n==='A0'?'inicial':n)+'. ':''}Necesitas ${k*0.75} de ${k} aciertos en cada nivel consecutivo. Estimación de vocabulario de Diccio, sin validez oficial.</p>${mas}
 <div class="grupo" style="text-align:left;margin-top:24px">${blocks.map(([t,c])=>`<div class="aj"><b style="width:44px">${t}</b><div><div class="pbar" style="margin:0"><b style="width:${c/k*100}%"></b></div></div><span class="mut">${c}/${k}</span></div>`).join('')}</div>
 <div style="margin-top:auto;display:grid;gap:12px"><button class="btn" data-a="finQ">${nivSig()?'Aprender ':'Practicar '}${nivJug()}</button><button class="btn sec" data-a="otra">Repetir el test</button></div></div>`;

}

// ===== Tarjetas =====
let T=null;
function abrirTarjetas(ps,o={}){
 ps=(ps||[]).filter(Boolean);if(!ps.length)return aviso('Todavía no hay palabras para repasar');
 T={ps:o.orden?ps.slice(0,20):alternateTopics(mezclar(ps)).slice(0,20),i:0,sabe:0,otra:[],o};
 abrir('<div class="quiz" id="tarj"></div>','arriba');pintaTarj();
}
function pintaTarj(){
 const el=$('#tarj');if(!el)return;if(T.i>=T.ps.length)return finTarj();const p=T.ps[T.i];
 el.innerHTML=`<div class="qtop"><button class="rb" data-a="cerrar" aria-label="Salir">${ic('x')}</button><div class="pbar"><b style="width:${T.i/T.ps.length*100}%"></b></div><span class="cnt">${T.i+1}/${T.ps.length}</span></div>
 <span class="modo">${esc(T.o.titulo||'Tarjetas')}</span>
 <div class="flash" style="--mc:var(--${(CATS[p.cat]||{}).c||'blu'})"><div class="cara" data-a="girar" role="button" tabindex="0" aria-label="Dar la vuelta a la tarjeta">
  <div class="lado"><p class="w" lang="de">${renderTitle(p,S.aj.color)}</p>${p.ipa?`<small>[${esc(p.ipa)}]</small>`:''}<button class="rb" data-a="decir" data-v="${esc(p.id)}" aria-label="Escuchar ${esc(spoken(p))}">${ic('alt')}</button><small>Toca la tarjeta para ver qué significa</small></div>
  <div class="lado atras"><p class="w" style="font-size:30px">${singleWord(p.es)}</p>${extra(p)?`<small lang="de">${esc(extra(p))}</small>`:''}${p.ej?`<p lang="de" style="margin:12px 0 0">${ejHTML(p)}</p><small>${esc(p.ejEs)}</small>`:''}</div></div></div>
 <div class="dos" style="margin-top:0"><button class="btn sec" data-a="tarjNo">Otra vez</button><button class="btn" data-a="tarjSi">Me la sé</button></div>`;
}
function finTarj(){
 if(T.o.mis)pasoMis(T.o.mis,1);
 if(T.o.rs)rsAvanza(T.o.rs);
 if(T.o.cap){const[ci,i]=T.o.cap;if((S.camino[ci]||0)<=i){S.camino[ci]=i+1;if(i+1>=CAPITULOS[ci].j.length)postal(ci)}}revisar();
 $('#tarj').innerHTML=`<div class="fin">${il('tarjetas')}<h1>¡Mazo terminado!</h1><p class="mut">${T.o.cap||T.o.rs?'Ya conoces las palabras de esta etapa.':'Has repasado '+T.ps.length+' palabras.'}</p>
 <div class="cifras"><div><b>${T.sabe}</b><span>me las sé</span></div><div><b>${T.otra.length}</b><span>otra vez</span></div><div><b>${aprendidas()}</b><span>aprendidas</span></div></div>
 <div style="margin-top:auto;display:grid;gap:12px">${T.otra.length?`<button class="btn" data-a="tarjOtra">Repasar las ${T.otra.length} que faltan</button>`:''}<button class="btn ${T.otra.length?'sec':''}" data-a="finQ">${T.o.cap||T.o.rs?'Continuar':'Terminar'}</button></div></div>`;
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
 const P=S.perfil,nom=(P.nombre||'').trim(),r=racha(),act=nivActual();
 const t=(i,b,d,a,l)=>`<button class="yt" data-a="${a}" aria-label="${esc(l||b+': '+d)}">${il(i,'mi')}<b>${esc(b)}</b><small>${esc(d)}</small></button>`;
 const themes=selectorLabel('',S.seguir,TEMAS_SEL()),fo=background(P.fondo).t;
 const style=S.aj.tema==='dia'?'Día':'Noche';
 return `<div class="scr yo2"><header class="yo-cab">${fichaXL()}<div class="yo-q"><h1>${nom?esc(nom):'Tu espacio'}</h1><div class="yo-chips">
 ${act?`<span class="yo-chip" tabindex="0"><i style="background:${NIVCOL[act]}"></i>Nivel ${act}</span>`:`<button class="yo-chip" data-a="test" aria-label="Haz el test de nivel">Haz el test</button>`}
 <span class="yo-chip" tabindex="0" role="group" title="Racha" aria-label="${r?r+(r===1?' día seguido':' días seguidos'):'Aún sin racha'}">${ic('llama')}${r?r+(r===1?' día':' días'):'Sin racha'}</span></div></div>
 <button class="rb" data-a="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></header>
 ${S.cuenta?'':`<button class="card yo-cta" data-a="crearCuenta"><i>${ic('escudo')}</i><div><b>Guarda tu progreso</b><span>Crea tu cuenta: no pierdes tus palabras ni tu racha.</span></div>${ic('sig')}</button>`}
 ${adminVisible?`<button class="card da-entry" data-a="adminPanel">${ic('escudo')}<span>Panel de administración</span>${ic('sig')}</button>`:''}
 <h2 class="etq">Ajustes rápidos</h2><div class="yts">
 ${t('tarjetas','Objetivo',P.dia+' al día','ajDia','Objetivo diario: '+P.dia+' palabras al día')}
 ${t('temasSigues','Temas',themes==='Todos los temas'?'Todos':themes,'temasFeed','Temas de tus palabras: '+themes)}
 ${t('fondos','Fondo',fo,'fondos','Fondo de las palabras: '+fo)}
 ${t('estilos','Estilo',style,'estilos','Tema y letra: '+style)}
 ${t('recordatorios','Avisos',P.aviso&&P.aviso.npal?P.aviso.pal+' al día':P.aviso&&P.aviso.on?'Recordatorio':'Apagados','avisos','Notificaciones: '+txtNoti(P.aviso))}
 ${t('test','Nivel',S.test?'Repetir test':'Hacer test','test',S.test?'Repetir test de nivel':'Hacer test de nivel')}
 ${t('instalar','Instalar','Como app','instalar','Instalar en el móvil')}
 <button class="yt" data-a="compartirApp" aria-label="Compartir Diccio"><span class="yt-logo">${logoCompartir}</span><b>Compartir</b><small>Invita</small></button></div>
 <h2 class="etq">Tu progreso</h2>
 <div class="card hoyc"><div class="fila1"><div><small>Tu semana</small><b>${ic('llama')} ${r} ${r===1?'día seguido':'días seguidos'}</b></div>${anillo()}</div>${semana()}</div>
 ${htmlNivel()}${htmlSabes()}${cmpMini()}
 <h2 class="etq">Tus logros</h2>${htmlMedallas()}${htmlPostales()}${htmlSellos()}
 <div class="pie-latido"><img src="${CORAZON}" alt=""><span>Diccio es una herramienta de latido.ch</span></div></div>`;
}

function cmpMini(){
 const n=correctCount(S.w),stats=comparison(n,obtenerReparto('todos'));
 const phrase=!n?'Juega y compárate con los demás':stats?`Superas al ${stats.percent} % de quienes juegan`:'Pronto podrás compararte con los demás';
 const bars=stats?.heights??Array(20).fill(0);
 return `<button class="card cmp2" data-a="cmpHoja"><div class="bc1"><div><small>Tú y los demás</small><b>${phrase}</b></div>${ic('sig')}</div>
 <div class="cmp2-b" aria-hidden="true">${bars.map((x,i)=>`<i${i===stats?.bin&&n?' class="tu"':''} style="height:${stats?Math.max(10,x):5}%"></i>`).join('')}</div>
 <span class="cmp2-n">${n} ${n===1?'palabra acertada':'palabras acertadas'}${stats?' · '+stats.personas+' personas':''}</span></button>`;
}
function openComparison(){
 CMP='todos';
 abrirHoja(`<h3>Tú y los demás</h3><div class="cmp cmp-h" id="cmp">${htmlCompara()}</div>`);
}
function abrirAjustes(){abrir(`${tb('Ajustes')}<div class="cuerpo" id="aj">${htmlAjustes()}</div>`)}
function repAj(){const a=$('#aj');if(a)a.innerHTML=htmlAjustes()}
function htmlAjustes(){
 const P=S.perfil,J=S.aj,sw=(k,t,d)=>`<button class="aj" role="switch" aria-checked="${!!J[k]}" data-a="sw" data-v="${k}"><div><b>${t}</b>${d?`<small>${d}</small>`:''}</div><span class="sw"></span></button>`;
 return `<h2 class="etq" style="margin-top:8px">Tu cuenta</h2><div class="grupo">${S.cuenta?`<button class="aj" data-a="miCuenta"><div><b>Mi cuenta</b><small>${esc(S.cuenta.correo)}</small></div>${ic('sig')}</button><button class="aj" data-a="accSalir"><div><b>Cerrar sesión</b></div>${ic('salir')}</button>`:`<button class="aj" data-a="crearCuenta"><div><b>Crear cuenta o entrar</b><small>Con Google, con tu cuenta de Latido o con tu correo</small></div>${ic('sig')}</button>`}</div>
 <h2 class="etq">Tu perfil</h2><div class="grupo">
 <label class="aj"><div><b>Nombre</b></div><input class="inp" id="ajn" value="${esc(P.nombre)}" maxlength="30" autocomplete="given-name" style="max-width:58%;min-height:44px"></label>
 <button class="aj" data-a="test"><div><b>Nivel</b><small>${nivActual()?'Dominas hasta '+nivActual():'Desde cero'} · Practicas ${nivJug()}</small></div>${ic('sig')}</button>
 <div class="aj apilado"><b>Palabras al día</b><div class="seg">${[3,5,10,15].map(n=>`<button data-a="ajDiaN" data-v="${n}" aria-pressed="${P.dia===n}">${n}</button>`).join('')}</div></div></div>
 <h2 class="etq">Aprendizaje</h2><div class="grupo">
 <button class="aj" role="switch" aria-checked="${P.suizo!=='no'}" data-a="swSuizo"><div><b>Suizo alemán</b><small>Incluye palabras en dialecto</small></div><span class="sw"></span></button>
 ${sw('trad','Traducir los ejemplos','Muestra cada frase también en español')}
 ${sw('color','Artículos en color','der en azul, die en rojo, das en verde')}

 <div class="aj apilado"><b>Velocidad de la voz</b><div class="seg">${[[.75,'Lenta'],[.9,'Normal'],[1.05,'Rápida']].map(([v,t])=>`<button data-a="ajVel" data-v="${v}" aria-pressed="${J.vel==v}">${t}</button>`).join('')}</div></div></div>
 <h2 class="etq">Apariencia</h2><div class="grupo">
 <button class="aj" data-a="estilos"><div><b>Tema y letra</b><small>${J.tema==='dia'?'Día':'Noche'} · ${(ESTILOS.find(e=>e.id===J.estilo)||ESTILOS[0]).t}</small></div>${ic('sig')}</button>
 <button class="aj" data-a="fondos"><div><b>Fondo de las palabras</b><small>${(background(P.fondo)).t}</small></div>${ic('sig')}</button></div>
 ${sw('quieto','Menos animaciones','Deja los paisajes quietos')}
 <h2 class="etq">Tus datos</h2><div class="grupo">
 <button class="aj" data-a="repetirOnb"><div><b>Ver otra vez la bienvenida</b></div>${ic('sig')}</button>
 <button class="aj peligro" data-a="borrar"><div><b>Borrar mi progreso</b><small>Tu progreso se guarda solo en este navegador</small></div></button></div>
 <div class="pie-latido"><img src="${CORAZON}" alt=""><span>Diccio es una herramienta de latido.ch</span><button class="source-link" data-a="fuentes">Fuentes del vocabulario</button></div>`;
}
function abrirEstilos(){abrir(`${tb('Estilos')}<div class="cuerpo" id="est">${htmlEstilos()}</div>`)}
function htmlEstilos(){
 const J=S.aj;
 return `<h2 class="etq" style="margin-top:8px">Tema</h2><div class="g2">${[['dia','Día','#F4F6FB','#1D2230'],['noche','Noche','#131722','#F2F3F7']].map(([v,t,bg,c])=>`<button class="card estilo" data-a="tema" data-v="${v}" aria-pressed="${J.tema===v}" style="flex-direction:column;align-items:stretch;margin:0"><span class="mue" style="width:100%;height:90px;background:${bg};color:${c};border:2px solid var(--line)">Aa</span><b style="text-align:center">${t}</b></button>`).join('')}</div>
 <h2 class="etq">Letra de las palabras</h2>${ESTILOS.map(e=>{const lk=!contentAvailable(e,S.plus);return `<button class="card estilo" data-a="${lk?'plus':'estilo'}" data-v="${e.id}" aria-pressed="${J.estilo===e.id}"><span class="mue" style="font-family:${e.f};${e.id==='mano'?'font-size:38px':''}" lang="de">Wort</span><div style="flex:1"><b>${e.t}</b><small class="mut" style="display:block" lang="de">die Wohnung · der Zug</small></div>${lk?ic('candado'):J.estilo===e.id?ic('check'):''}</button>`}).join('')}`;
}
function abrirFondos(){abrir(`${tb('Fondos')}<div class="cuerpo"><p class="mut" style="margin-top:0">El paisaje que ves detrás de cada palabra. Si eliges una foto tuya, se queda solo en este dispositivo.</p><div class="fondos" id="fds">${htmlFondos()}</div></div>`)}
function htmlFondos(onb=false){
 const selected=background((onb?O.d:S.perfil).fondo).id;
 return FONDOS.map(f=>{
  if(!unlocked(f.id,G.ruta,postalHecha,selected))return fndBloq(f);
  if(f.id==='foto'&&!photo)return `<button class="fnd fnd-foto" data-a="fotoElegir"><span class="ff-in">${ic('imagen')}<b>Tu foto</b><small>Elige una de tu galería</small></span></button>`;
  const tile=`<button class="fnd" data-a="${onb?'onbFondo':'fondo'}" data-v="${f.id}" aria-pressed="${selected===f.id}">${escena(f.id)}${f.anim?'<i class="animb">Animado</i>':''}<span>${f.t}</span></button>`;
  return f.id==='foto'?`<div class="fndw">${tile}<button class="fpill" data-a="fotoElegir">${ic('imagen')}Cambiar</button><button class="fqui" data-a="fotoQuitar" aria-label="Quitar tu foto">${ic('x')}</button></div>`:tile;
 }).join('');
}
function updatePhoto(value,message){
 setPhoto(value);
 const profile=O?O.d:S.perfil;
 const id=value?'foto':profile.fondo==='foto'?'suave':profile.fondo;
 if(O)A.onbFondo(id);else A.fondo(id);
 aviso(message);
}
function choosePhoto(){
 const input=document.createElement('input'),user=sessionUser.id;
 input.type='file';input.accept='image/*';input.hidden=true;
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  if(!file.type.startsWith('image/'))return aviso('Elige una imagen');
  try{
   const value=await preparePhoto(file);
   let message='Tu foto ya es el fondo';
   try{await photoStore(user,value)}catch{value.temporary=true;message='Tu foto se usará hasta que cierres la app'}
   if(user===sessionUser?.id)updatePhoto(value,message);
  }catch{aviso('No se pudo abrir la foto')}
 };
 input.click();
}
async function removePhoto(){
 const user=sessionUser.id;
 try{await photoStore(user,null)}catch{if(!photo?.temporary)return aviso('No se pudo quitar la foto')}
 if(user===sessionUser?.id)updatePhoto(null,'Foto quitada');
}
function abrirSeguir(){abrir(`${tb('Temas que sigues')}<div class="cuerpo"><p class="mut" style="margin-top:0">Tu feed de palabras sale de estos temas.</p>${filaTodos('seguir')}<div class="grupo" id="sgs">${htmlSeguir()}</div></div>`)}
function htmlSeguir(){return SECCIONES.flatMap(s=>s.cats).filter(c=>!/^[ABC][12]$/.test(c)).map(c=>{const lk=!libre(c);return `<button class="aj" ${lk?'':`role="switch" aria-checked="${S.seguir.includes(c)}"`} data-a="${lk?'plus':'swSeguir'}" data-v="${c}">${il(IL[c]?c:'basicos','mi')}<div><b>${CATS[c].t}</b><small>${palabrasDe(c).length} palabras${lk?' · Plus':''}</small></div>${lk?ic('candado'):'<span class="sw"></span>'}</button>`}).join('')}
// ===== notificaciones: palabras en el móvil (hasta 5 al día) y el recordatorio de la racha =====
const DIAS_ES=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MESES_ES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function palNoti(previousId,profile){
 return chooseNotification(PAL,profile?{perfil:profile,w:S.w}:S,previousId);
}
const notiHTML=p=>`<div class="noti"><span class="noti-ic"><img src="${notificationIcon(p)}" alt="${esCH(p)?'Palabra de Suiza':''}"></span><div><small><b>Diccio</b> · ahora</small><strong lang="de">${wordLine(p.w)}</strong><span>${esc(p.es)}</span></div></div>`;
let NOTI_P=null,ONB_P=null;
function htmlBloqueo(){const f=background(S.perfil.fondo),d=new Date(),p=NOTI_P||(NOTI_P=palNoti());
 return `<div class="bloqueo ${f.claro?'claro':''}" aria-label="Así se verá en tu móvil"><div class="bgw">${escena(f.id)}</div><div class="bl-h" aria-hidden="true"><b>${formatTime(d.getHours()*60+d.getMinutes())}</b><span>${DIAS_ES[d.getDay()]} ${d.getDate()} de ${MESES_ES[d.getMonth()]}</span></div><button class="bl-n" data-a="otraNoti" aria-label="Ejemplo: ${esc(p.w)}, ${esc(p.es)}. Toca para ver otra palabra">${notiHTML(p)}</button></div>`}
let activating=false;
async function enableDeviceAlerts(report=aviso){
 if(activating||!sessionUser)return false;
 const id=sessionUser.id;
 if(alertsEnabled(id))return true;
 activating=true;
 try{
  const message=await toggleAlerts(id,accounts.client);
  if(sessionUser?.id!==id)return false;
  report(message);
  repAv();
  return alertsEnabled(id);
 }catch{report('No se pudieron activar los avisos. Comprueba la conexión y vuelve a intentarlo.');return false}
 finally{activating=false}
}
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
 ${remotePush()&&!alertsEnabled(sessionUser?.id)?'<button class="btn" data-a="avisosLocal">Activar avisos aquí</button><p class="peque">Permite las notificaciones para recibir palabras aunque cierres Diccio. En iPhone, abre la app desde la pantalla de inicio.</p>':''}
 <h2 class="etq">Palabras en tu móvil</h2><div class="grupo">
 <button class="aj" role="switch" aria-checked="${!!A.npal}" data-a="swPal"><div><b>Recibir palabras</b><small>Cada una con su significado</small></div><span class="sw"></span></button>
 ${A.npal?`<div class="aj apilado"><b>¿Cuántas al día?</b><div class="seg cuantas">${[1,2,3,4,5].map(n=>`<button data-a="avPal" data-v="${n}" aria-pressed="${A.pal===n}" aria-label="${n} ${n===1?'palabra':'palabras'} al día">${n}</button>`).join('')}</div></div>
 <label class="aj"><div><b>Desde</b></div>${hora('avDesde',A.desde)}</label>
 <label class="aj"><div><b>Hasta</b></div>${hora('avHasta',A.hasta)}</label>
 <div class="aj apilado"><b>¿Qué palabras?</b><div class="seg">${[['mix','Las dos'],['nuevas','Nuevas'],['repaso','Repaso']].map(([v,t])=>`<button data-a="avQue" data-v="${v}" aria-pressed="${A.que===v}">${t}</button>`).join('')}</div></div>`:''}</div>
 ${A.npal?`<p class="horas">${ic('reloj')}<span>${A.pal===1?'Llegará a las ':'Llegarán a las '}${hs.join(' · ')}</span></p>`:''}
 <h2 class="etq">Tu racha</h2><div class="grupo">
 <button class="aj" role="switch" aria-checked="${!!A.on}" data-a="swAviso"><div><b>Recordatorio diario</b><small>Solo si ese día aún no has jugado</small></div><span class="sw"></span></button>
 ${A.on?`<label class="aj"><div><b>Hora</b></div>${hora('avh',A.hora)}</label><div class="aj apilado"><b>Días</b><div class="dias">${['L','M','X','J','V','S','D'].map((d,i)=>`<button data-a="avDia" data-v="${i}" aria-pressed="${A.dias.includes(i)}" aria-label="${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][i]}">${d}</button>`).join('')}</div></div>`:''}</div>
 ${installationPlatform().ios&&!installationState().installed?'<button class="install-link" data-a="instalar">Cómo instalar Diccio en tu iPhone</button>':''}
 ${remotePush()&&!alertsEnabled(sessionUser?.id)?'':`<button class="btn" style="margin-top:12px" data-a="avisosLocal">${alertsEnabled(sessionUser?.id)?'Desactivar avisos aquí':'Activar avisos aquí'}</button>`}
 <p class="peque">${remotePush()?'Hasta 5 palabras al día, incluso con Diccio cerrada. Recibirás los avisos en el último dispositivo que actives. En iPhone, abre Diccio desde la pantalla de inicio.':'Hasta 5 palabras al día mientras la app local esté abierta.'}</p>`}

const txtNoti=A=>A.npal?`${A.pal} ${A.pal===1?'palabra':'palabras'} al día · ${A.desde}–${A.hasta}`:A.on?'Solo el recordatorio diario':'Desactivadas';


let CMP='todos';
const CMP_G=['todos',...JUEGOS6];
function htmlCompara(){
 const g=CMP,n=correctCount(S.w,g),stats=comparison(n,obtenerReparto(g));
 const head=`<div class="cmp-chips" role="group" aria-label="Elige el juego">${CMP_G.map(x=>`<button data-a="cmpG" data-v="${x}" aria-pressed="${g===x}">${x==='todos'?'Todos los juegos':MODOS[x].t}</button>`).join('')}</div>
 <div class="cmp-top"><b>${n}</b><span>${n===1?'palabra acertada':'palabras acertadas'}</span></div>`;
 if(!stats)return head+'<p class="cmp-frase">Pronto podrás compararte con quienes juegan en Diccio</p><p class="peque">Solo se usan totales. Nadie ve tu nombre.</p>';
 const {personas,maximo:M,bin:b,percent:pc,mean:media,heights:d}=stats;
 const B=d.length,alto=i=>d[i];
 return head+`
 <p class="cmp-frase">${n?`Superas al <b>${pc} %</b> de quienes juegan`:'Aún no has acertado palabras aquí. ¡Juega una partida!'}</p>
 <div class="histo" role="img" aria-label="${n} ${n===1?'palabra acertada':'palabras acertadas'}. La media es ${media}.${n?` Superas al ${pc} % de quienes juegan.`:''}">
 <div class="barras">${d.map((x,i)=>`<i${i===b&&n?' class="tu"':''} style="height:${alto(i)}%"></i>`).join('')}</div>
 <span class="media" style="left:${(media/M*100).toFixed(1)}%"></span>
 ${n?`<span class="yo" style="left:${((b+.5)/B*100).toFixed(1)}%;bottom:${Math.round(alto(b)/100*92)+8}px"><span class="mini-ficha"><b>${esc(inicialJugador())}</b><i style="background:${gradCursor()}"></i></span></span>`:''}</div>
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
let alertFeedback='';
function needsAlertPermission(){
 return O&&PASOS[O.i].k==='aviso'&&O.d.aviso.npal&&remotePush()&&!alertsEnabled(sessionUser?.id);
}
async function activateOnboardingAlerts(){
 if(!needsAlertPermission()||activating)return;
 const current=O;
 alertFeedback='';
 const result=enableDeviceAlerts(message=>{if(O===current)alertFeedback=message});
 pintaOnb();
 const active=await result;
 if(O!==current||PASOS[O.i].k!=='aviso')return;
 if(active)void persistence.flush();
 pintaOnb();
 $('#onbBtn').focus({preventScroll:true});
}
function onbNotification(value){
 if(activating)return;
 const a=O.d.aviso,scroll=$('#onb .cue').scrollTop;
 if(value)a.pal=notificationSettings({pal:value}).pal;
 else{
  a.npal=!a.npal;
  alertFeedback='';
  if(needsAlertPermission())return activateOnboardingAlerts();
 }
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
 {k:'multi',id:'metas',t:'¿Para qué quieres el alemán?',s:'Elige todas las que quieras.',ops:[['trabajo','Para el trabajo'],['papeles','Para papeles y trámites'],['gente','Para hablar con vecinos y amigos'],['hijos','Por el colegio de mis hijos'],['examen','Para un examen oficial'],['gusto','Por interés personal']]},
 {k:'uno',id:'zona',t:'¿Dónde vives?',s:'Así sabemos qué palabras vas a oír.',ops:[['zh','Zúrich'],['be','Berna'],['bs','Basilea'],['lu','Lucerna y Suiza central'],['sg','San Galo y el este'],['ag','Argovia y Soleura'],['otra','Otra zona de Suiza'],['fuera','Todavía no vivo en Suiza']]},
 {k:'parte',t:'Personaliza la app',s:'Parte 2 de 3 · 4 pasos rápidos',il:'estilos'},
 {k:'uno',id:'inicioNivel',t:'¿Qué tal tu alemán?',s:'Un test de vocabulario adapta Diccio a tu nivel.',ops:[['A0','Empiezo de cero','Nunca lo he estudiado'],['test','Ya sé algo de alemán','Al terminar, un test de 24 preguntas marca tu nivel']]},
 {k:'uno',id:'dia',t:'Elige tu objetivo',s:'Es tu objetivo diario. Lo puedes cambiar cuando quieras.',ops:[[3,'3 palabras','Tranquilo'],[5,'5 palabras','Normal'],[10,'10 palabras','En serio'],[15,'15 palabras','A tope']]},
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
 d.inicioNivel='';if(!S.onb){d.nivel='A0';d.suizo='';d.zona=''}
 alertFeedback='';ONB_P=null;O={i:0,d};pintaOnb();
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
 else if(P.k==='aviso'){if(needsAlertPermission()){
  btn=activating?'Activando…':alertFeedback?'Volver a intentar':'Activar notificaciones';
  ok=!activating;
 }
 const p=ONB_P||(ONB_P=palNoti(null,d));cue=`<div class="noti-demo">${notiHTML(p)}</div><div class="grupo"><button class="aj" role="switch" aria-checked="${!!d.aviso.npal}" data-a="onbSwPal" ${activating?'disabled':''}><div><b>Recibir palabras</b></div><span class="sw"></span></button>${d.aviso.npal?`<div class="aj apilado"><b>¿Cuántas al día?</b><div class="seg cuantas">${[1,2,3,4,5].map(n=>`<button data-a="onbPal" ${activating?'disabled':''} data-v="${n}" aria-pressed="${d.aviso.pal===n}" aria-label="${n} ${n===1?'palabra':'palabras'} al día">${n}</button>`).join('')}</div></div>`:''}</div><p class="peque" style="text-align:left">Llegan entre las ${esc(d.aviso.desde)} y las ${esc(d.aviso.hasta)}. Lo cambias cuando quieras en Yo › Notificaciones.</p>`}
 else if(P.k==='fondo')cue=`<div class="fondos">${htmlFondos(true)}</div>`;
 else if(P.k==='cuenta'){ACC={modo:'crear',desde:'onb'};cue=`${botonesAcceso('crear')}<p class="ac-nota">${ic('escudo')}<span>¿Tienes cuenta en Latido? Úsala aquí.</span></p>`;btn='Ahora no'}
 else if(P.k==='listo'){const f=background(d.fondo);cue=`<div class="movil ${f.claro?'claro':''}"><div class="bgw">${escena(f.id)}</div><div class="pw" lang="de">${renderTitle({w:'Wohnung',tipo:'die'},S.aj.color)}<small>piso, vivienda</small></div><span class="mano">${ic('arriba')}</span></div><h1>${P.t}</h1><p class="sub">${P.s}</p>`;btn='Empezar a aprender'}
 el.className='onb'+(centro?' centro':'');
 el.innerHTML=`${P.k==='hola'?'':`<div class="top"><button class="rb" data-a="onbAtras" aria-label="Atrás">${ic('atras')}</button><div class="prog"><b style="width:${O.i/(PASOS.length-1)*100}%"></b></div></div>`}
 ${centro?'':`<h1>${P.t}</h1>${P.s?`<p class="sub">${P.s}</p>`:''}`}<div class="cue">${cue}</div>
 <div class="pie">
 ${P.k==='aviso'&&d.aviso.npal&&remotePush()?`<p class="peque" role="status" id="onbAlertStatus">${alertsEnabled(sessionUser?.id)?'Notificaciones activadas en este dispositivo':activating?'Acepta el permiso del dispositivo para recibir palabras.':esc(alertFeedback||'Puedes activarlas aquí. Si usas un iPhone, abre Diccio desde la pantalla de inicio.')}</p>`:''}
 <button class="btn ${P.k==='cuenta'?'sec':''}" data-a="onbSig" id="onbBtn" ${ok?'':'disabled'}>${btn}</button>${needsAlertPermission()&&!activating?'<button class="ac-link ya" data-a="onbSkipAlerts">Ahora no</button>':''}${P.k==='hola'?'<button class="ac-link ya" data-a="onbYaCuenta">Ya tengo cuenta</button><p class="peque">Una herramienta de latido.ch para la comunidad hispanohablante en Suiza</p>':''}</div>`;
 if(P.k==='nombre')setTimeout(()=>{const x=$('#onbN');if(x)x.focus()},60);
}
function terminarOnb(){
 const d=O.d,conTest=d.inicioNivel==='test';delete d.inicioNivel;d.nivel=S.onb?S.perfil.nivel:'A0';if(!d.suizo)d.suizo='si';
 S.perfil=d;S.seguir=[...new Set([...d.temas,...(d.suizo==='si'?['suizo','helvetismos']:['helvetismos'])])];S.onb=1;guardar();
 const el=$('#onb');if(el)el.remove();O=null;
 navigate('/descubre');if(conTest)abrirTest();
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
Object.assign(ICO,G.iconos);
const EST=Object.fromEntries(G.estados.map(e=>[e.id,{t:e.nombre,p:e.plural,c:e.color,h:e.ayuda}]));
const estado=id=>wordState(S.w[id]);
const HITOS=G.hitos,NIV6=G.niveles.map(x=>x.nivel);
const NIVCOL=Object.fromEntries(G.niveles.map(x=>[x.nivel,x.color]));
const NIVNOM=Object.fromEntries(G.niveles.map(x=>[x.nivel,x.nombreColor]));
const availableLevels=LEVELS.filter(n=>PAL.some(p=>p.niv===n));
function nivJug(){return adaptLevel(S.perfil.nivel,S.g,availableLevels)}
function extraReview(){return S.aj.reviewLevel===nivJug()&&!!previousLevel(nivJug())}
function courseMessage(){
 const level=nivJug();
 if(nivActual()==='C2')return 'Has conseguido todos los colores. Sigue practicando C2.';
 return nivSig()?'Ahora aprendes '+level+'.':'Sigue repasando '+level+' hasta que haya palabras del siguiente nivel.';
}
const sabesDe=ps=>ps.filter(p=>((S.w[p.id]||{}).c||0)>=3).length;
const sabesN=()=>Object.keys(S.w).filter(k=>POR[k]&&S.w[k].c>=3).length;
function contarEstados(){const c={vista:0,aprendiendo:0,sabes:0,dominada:0};Object.keys(S.w).forEach(k=>{if(!POR[k])return;const e=estado(k);if(e in c)c[e]++});return c}
const palNivel=n=>PAL.filter(p=>p.niv===n&&(S.perfil.suizo!=='no'||p.cat!=='suizo'));
const nivSig=()=>S.g.niv.includes(nivJug())?'':nivJug();
const nivActual=()=>NIV6.filter(n=>S.g.niv.includes(n)).pop()||'';
function gradCursor(){return 'linear-gradient(180deg,'+NIV6.map((n,i)=>`${S.g.niv.includes(n)?NIVCOL[n]:'#D5DAE4'} ${(i*100/6).toFixed(2)}% ${((i+1)*100/6).toFixed(2)}%`).join(',')+')'}
const fichaXL=()=>ficha('fija xl');
function gBase(){return{niv:[],med:{},mis:{},rs:{},hito:0,partidas:0,alea:0,manana:[],sit:'',sitUlt:'',gipfel:0,cero:0,finPost:0}}
let FIESTAS=[];
function fiesta(o,primero){primero?FIESTAS.unshift(o):FIESTAS.push(o)}
function fiestas(){
 if(!FIESTAS.length||hoja.className)return;
 if(capa.querySelector('#quiz,#tarj,#dir'))return;
 const o=FIESTAS.shift();abrirHoja(htmlFiesta(o),true);hoja.dataset.tipo='fiesta';
}
function htmlFiesta(o){
 const seguir=`<button class="btn" data-a="fiestaSig" style="margin-top:20px">Continuar</button>`;
 if(o.k==='sello'||o.k==='fichaCH')return fiestaSuiza(o,seguir);
 if(o.k==='hito'){const sig=HITOS.find(h=>h>o.n);return `<div class="f-num">${o.n}</div><p class="f-k">Nueva meta</p><h3>¡Ya sabes ${o.n} palabras!</h3><p class="mut">${sig?'La próxima meta: '+sig+' palabras.':'Eres de las personas que más palabras saben.'}</p>${seguir}`}
 if(o.k==='postal'||o.k==='postalFin'){const fin=o.k==='postalFin',L=fin?POSTAL_FIN:LUGARES[o.ci],F=FONDOS.find(f=>f.id===L.f);
  return `${postalHTML(fin?'fin':o.ci)}<p class="f-k" style="margin-top:16px">${fin?'Ruta completada':'Etapa '+(o.ci+1)+' completada · postal nueva'}</p><h3>${fin?'Has recorrido toda Suiza':'Grüsse aus '+esc(L.n)}</h3><p class="mut">${esc(L.d)}</p><p class="f-fondo">${ic('imagen')}<span>Fondo nuevo: <b>${F?F.t:''}</b></span></p><div class="dos" style="margin-top:16px"><button class="btn sec" data-a="fiestaSig">Continuar</button><button class="btn" data-a="postalUsar" data-v="${L.f}">Usar de fondo</button></div>`}
 if(o.k==='medalla'){const m=MEDALLAS.find(x=>x.id===o.id);return `<div class="f-clavo">${clavoSVG(m,1)}</div><p class="f-k">Nueva medalla</p><h3>${m.t}</h3><p class="mut">${m.d}</p>${seguir}`}
 if(o.k==='chuleta'){const s=SITU[o.id];return `<div class="f-chu" style="--mc:var(--${s.c})">${il(s.il)}<span>${ic('nota')}</span></div><p class="f-k">Chuleta nueva</p><h3>Chuleta: ${esc(s.t)}</h3><p class="mut">Las ${s.f.length} frases clave para ese momento, con su audio, ya están en tu mochila.</p><div class="dos" style="margin-top:16px"><button class="btn sec" data-a="fiestaSig">Continuar</button><button class="btn" data-a="chuleta" data-v="${o.id}">Ver chuleta</button></div>`}
 if(o.k==='nivel')return `<div class="f-ficha">${fichaXL()}</div><p class="f-k">Nivel nuevo</p><h3>¡${o.n} conseguido!</h3><p class="mut">${o.cols?'El test lo confirma: tu cursor gana '+o.cols+'.':'Tu cursor gana el '+NIVNOM[o.n]+'.'} ${courseMessage()}</p>${seguir}`;
 return seguir;
}
function revisar(mudo){
 const g=S.g,n=sabesN(),h=HITOS.filter(x=>x<=n).pop()||0;
 if(h>(g.hito||0)){g.hito=h;if(!mudo)fiesta({k:'hito',n:h})}
 const ps=palabrasDe('papeles');
 const earned=earnMedals(g,{swiss:sabesDe(palabrasDe('suizo')),documents:ps.length,knownDocuments:sabesDe(ps),
  streak:racha(),known:n,record:S.records.reloj,cards:postalesN()},hoy());
 if(!mudo)earned.forEach(id=>fiesta({k:'medalla',id}));
 guardar();
}
function juegoFin(sin){
 const g=S.g;g.partidas++;
 if(new Date().getHours()<9&&!g.manana.includes(hoy()))g.manana.push(hoy());
 if(Q.modo==='mezcla'&&!Q.test&&!Q.cap&&!Q.rs&&!Q.reto&&!Q.mis&&!Q.examen)g.alea++;
 if(Q.reto==='cero'&&!sin&&Q.ok>=15)g.cero=1;
 if(Q.cap&&!sin&&Q.cap[1]===CAPITULOS[Q.cap[0]].j.length-1&&!Q.fallos.length)g.gipfel=1;
 let o=null;
 if(Q.mis){const ok=!sin&&Q.ok>=8;if(ok)pasoMis(Q.mis,2);o=ok?{tit:'¡Paso 2 hecho!',sub:'Solo te queda «¿Qué dirías?» para ganar la chuleta.',ilu:'trofeo'}:{tit:'Casi',sub:'Necesitas 8 aciertos de 10. Inténtalo otra vez.',ilu:'cero'}}
 if(Q.examen){const ok=!sin&&Q.ok>=8;if(ok&&!g.niv.includes(Q.examen)){passExam(S,Q.examen);temasCambio=true;NOTI_P=null;fiesta({k:'nivel',n:Q.examen},1)}o=ok?{tit:'¡'+Q.examen+' conseguido!',sub:'Tu cursor gana el '+NIVNOM[Q.examen]+'. '+courseMessage(),ilu:'trofeo'}:{tit:'Esta vez no',sub:'Necesitas 8 aciertos de 10. Repasa un poco y vuelve a intentarlo.',ilu:'cero'}}
 revisar();return o;
}
function htmlSabes(){
 const c=contarEstados(),n=c.sabes+c.dominada,sig=HITOS.find(h=>h>n),tot=c.vista+c.aprendiendo+c.sabes+c.dominada;
 const seg=[['dominada',c.dominada],['sabes',c.sabes],['aprendiendo',c.aprendiendo],['vista',c.vista]];
 return `<button class="card sabesc" data-a="estados"><small>Tu vocabulario</small><div class="sbn"><span>Sabes</span><b>${n}</b><span>${n===1?'palabra':'palabras'}</span></div>
 <div class="sbbar">${tot?seg.filter(x=>x[1]).map(([k,v])=>`<i style="flex:${v};background:${EST[k].c}"></i>`).join(''):''}</div>
 <div class="sbley">${seg.map(([k,v])=>`<span><i style="background:${EST[k].c}"></i>${v} ${EST[k].p}</span>`).join('')}</div>
 ${sig?`<div class="sbmeta">${ic('cima')}<span>Próxima meta: <b>${sig} palabras</b> · te ${sig-n===1?'falta 1':'faltan '+(sig-n)}</span></div>`:''}</button>`;
}
function rsNivel(){
 if(rsFin())return {p:'Has completado la Ruta suiza: tu ficha lleva la esquina suiza.',btn:''};
 const n=rsN();
 return {p:'Ya tienes los tres colores. Tu siguiente meta: la Ruta suiza, con suizo alemán y palabras de cada región.'+(n?' Llevas '+n+' de '+RS.length+' sellos.':''),btn:`<button class="btn" data-a="irRS">${S.g.rs?.[0]?'Sigue la Ruta suiza':'Empieza la Ruta suiza'}</button>`};
}
function htmlSellos(){
 return `<div class="card postc rs-yo"><div class="bc1"><div><small>Tus sellos · Ruta suiza</small><b>${rsN()} de ${RS.length} regiones</b></div></div><div class="posts">${RS.map((E,ci)=>`<button data-a="selloVer" data-v="${ci}" aria-label="${rsHecha(ci)?'Sello de '+esc(E.n):'Sello de '+esc(E.n)+', por conseguir'}">${sello(ci,'',rsHecha(ci))}<small>${esc(E.l)}</small></button>`).join('')}</div></div>`;
}

// ---- celebraciones ----
function fiestaSuiza(o,seguir){
 if(o.k==='sello'){const E=RS[o.ci],sig=RS[o.ci+1];return `<div class="f-sello">${sello(o.ci,'xl')}</div><p class="f-k">Ruta suiza · etapa ${o.ci+1} completada</p><h3>Sello de ${esc(E.n)}</h3><p class="mut">${esc(E.d)}</p>${sig?`<p class="f-fondo">${ic('ruta')}<span>Siguiente: <b>${esc(sig.l)}</b> · ${esc(sig.t)}</span></p>`:''}${seguir}`}
 return `<div class="f-ficha f-dobla">${fichaCH()}</div><p class="f-k">Ruta suiza completada</p><h3>Tu ficha ya es suiza</h3><p class="mut">Lleva la esquina roja con la cruz, como las palabras de Suiza. La verás en tu ruta y en Yo.</p>${seguir}`;
}
function htmlNivel(){
 const n=nivSig(),act=nivActual();let t,p,btn='',pc=100;
 if(n){const ps=palNivel(n),k=sabesDe(ps),meta=examGoal(ps.length);pc=Math.min(100,Math.floor(k/meta*100));
  t=act?'Nivel '+act:'Tu primer color';
  if(k>=meta){p=`Ya sabes ${k} palabras de ${n}. Haz el examen y tu cursor gana el ${NIVNOM[n]}.`;btn=`<button class="btn" data-a="examen" data-v="${n}">Haz el examen de ${n}</button>`}
  else{
   p=`Estás aprendiendo ${n}. Sabes ${k} de ${ps.length} palabras. Al llegar a ${meta} (80 %) podrás hacer el examen.`;
   btn=`<button class="btn suave" data-a="practicarNivel">Practicar ${n}</button>`;
  }}
 else{t='Nivel '+act;p=courseMessage()}
 const swiss=rsAbierta()?rsNivel():null;
 const colors=`<div class="nivs" aria-label="Colores de tu cursor">${NIV6.map(x=>{const on=S.g.niv.includes(x);return `<span class="${on?'on':''}"><i style="${on?'background:'+NIVCOL[x]:''}"></i>${x}</span>`}).join('')}</div>`;
 return `<div class="card nivc nivc2"><div class="nv2"><div><small>Tu nivel</small><h3>${t}</h3></div>${n?`<span class="nv-sig">En curso · <b>${n}</b></span>`:''}</div>
 ${swiss?`<p>${swiss.p}</p>${colors}${swiss.btn}`:''}
 <p>${p}</p>
 ${n?`<div class="pbar"><b style="width:${pc}%"></b></div>`:''}
 ${extraReview()||struggling(PAL,S.w,nivJug())?`<p class="nivaviso">${extraReview()?'Estás repasando más palabras de '+previousLevel(nivJug())+'.':'¿Te cuesta '+nivJug()+'?'} <button data-a="masRepaso" aria-pressed="${extraReview()}">${extraReview()?'Volver al ritmo habitual':'Mezclar más palabras de '+previousLevel(nivJug())}</button></p>`:''}
 ${swiss?'':colors}${btn}</div>`;
}
function hEstados(){
 abrirHoja(`<h3>Cómo aprendes una palabra</h3><p class="mut">Cada palabra pasa por cuatro estados. «Sabes» cuenta las que ya sabes y las dominadas.</p>
 <div class="grupo">${['vista','aprendiendo','sabes','dominada'].map(k=>`<div class="aj"><span class="estado" style="--ec:${EST[k].c}"><i></i>${EST[k].t}</span><div><small>${EST[k].h}</small></div></div>`).join('')}</div>
 <p class="mut" style="font-size:13.5px">Si fallas una palabra, vuelve a «La estás aprendiendo». Así repasas justo las que se te resisten.</p><button class="btn" data-a="cerrarHoja">Entendido</button>`);
}
const place=l=>({n:l.lugar,f:l.fondo,y:l.recorteY,d:l.dato});
const LUGARES=G.ruta.lugares.map(place),POSTAL_FIN=place(G.ruta.postalFinal);
const postalHecha=ci=>(S.camino[ci]||0)>=CAPITULOS[ci].j.length;
const postalesN=()=>CAPITULOS.filter((_,ci)=>postalHecha(ci)).length;
function fndBloq(f){const ci=LUGARES.findIndex(L=>L.f===f.id),txt=ci>=0?'Etapa '+(ci+1)+' · '+LUGARES[ci].n:'Termina la Ruta';
 return `<button class="fnd bloq" data-a="fondoBloq" data-v="${f.id}" aria-label="${esc(f.t)}, bloqueado: ${esc(txt)}">${escena(f.id)}<span class="lock">${ic('candado')}</span><i class="fnd-lugar">${ic('pin')}${esc(txt)}</i><span>${f.t}</span></button>`}
function postalHTML(ci,mini){
 const L=ci==='fin'?POSTAL_FIN:LUGARES[ci],ok=ci==='fin'?postalesN()>=LUGARES.length:postalHecha(ci);
 if(!ok)return `<div class="postal cerrada${mini?' pmini':''}"><div class="po-img">${ic('candado')}<span>${ci==='fin'?'Termina la Ruta':'Etapa '+(ci+1)}</span></div><div class="po-pie">${esc(L.n)}</div></div>`;
 const img=`<svg viewBox="0 ${L.y} 400 300" aria-hidden="true"><image href="/fondos/${L.f}.svg" width="400" height="860"/></svg>`;
 return `<div class="postal${mini?' pmini':''}"><div class="po-img">${img}<span class="po-tit"><small>Grüsse aus</small><b>${esc(ci==='fin'?'der Schweiz':L.n)}</b></span><span class="po-sello" aria-hidden="true"><svg viewBox="0 0 20 20"><rect width="20" height="20" fill="#E5262F"/><path d="M8.2 4h3.6v4.2H16v3.6h-4.2V16H8.2v-4.2H4V8.2h4.2z" fill="#fff"/></svg></span></div>${mini?`<div class="po-pie">${esc(L.n)}</div>`:''}</div>`;
}
function postal(ci){fiesta({k:'postal',ci},1);if(postalesN()>=LUGARES.length&&!S.g.finPost){S.g.finPost=1;FIESTAS.splice(1,0,{k:'postalFin'})}}
function htmlPostales(){
 return `<div class="card postc"><div class="bc1"><div><small>Tus postales</small><b>${postalesN()} de ${LUGARES.length} lugares</b></div></div><div class="posts">${LUGARES.map((L,ci)=>`<button data-a="postal" data-v="${ci}" aria-label="${postalHecha(ci)?'Postal de '+esc(L.n):'Postal bloqueada: termina la etapa '+(ci+1)}">${postalHTML(ci,1)}</button>`).join('')}<button data-a="postal" data-v="fin" aria-label="${postalesN()===8?'Postal final':'Postal final bloqueada: termina toda la Ruta'}" >${postalHTML('fin',1)}</button></div></div>`;
}
const MEDALLAS=G.medallas.map(m=>({id:m.id,t:m.nombre,d:m.descripcion,c:m.color,i:m.icono}));
function clavoSVG(m,on){return `<svg class="clavo-s" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19.5" fill="${on?m.c:'none'}" stroke="${on?'rgba(20,25,40,.2)':'var(--clavoff)'}" stroke-width="2.2"${on?'':' stroke-dasharray="4.2 3.4"'}/>${on?'<circle cx="22" cy="22" r="15.2" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.6"/><path d="M9 15.5a15 15 0 0 1 11-9" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2.4" stroke-linecap="round"/>':''}<g transform="translate(13 13) scale(.75)" fill="none" stroke="${on?'#fff':'var(--clavoff)'}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${ICO[m.i]||''}</g></svg>`}
function htmlMedallas(){
 const g=S.g.med,n=MEDALLAS.filter(m=>g[m.id]).length,N=MEDALLAS.length;
 return `<button class="card medallasc" data-a="medallas" aria-label="Tus medallas: ${n} de ${N}"><div class="bc1"><div><small>Tus medallas</small><b>${n} de ${N} conseguidas</b></div>${ic('sig')}</div>
 <div class="medr" aria-hidden="true">${MEDALLAS.map(m=>`<span class="${g[m.id]?'on':''}">${clavoSVG(m,!!g[m.id])}</span>`).join('')}</div></button>`;
}
function abrirMedallas(){
 const g=S.g.med;
 abrirHoja(`<h3>Tus medallas</h3><p class="mut">Cada medalla es un logro: jugar cada día, completar la Ruta, conseguir chuletas…</p>
 <div class="medg">${MEDALLAS.map(m=>`<button class="med${g[m.id]?' on':''}" data-a="medalla" data-v="${m.id}">${clavoSVG(m,!!g[m.id])}<b>${m.t}</b><small>${g[m.id]?'Conseguida':esc(m.d)}</small></button>`).join('')}</div>`);
}
function hMedalla(id){
 const m=MEDALLAS.find(x=>x.id===id),f=S.g.med[id];if(!m)return;
 abrirHoja(`<div class="f-clavo">${clavoSVG(m,!!f)}</div><p class="f-k">${f?'Conseguida el '+fechaTxt(f):'Todavía no la tienes'}</p><h3>${m.t}</h3><p class="mut">${m.d}</p><button class="btn${f?'':' sec'}" data-a="medallas" style="margin-top:20px">Ver todas</button>`,true);
}
function fechaTxt(f){const[a,m,d]=f.split('-').map(Number);return d+' de '+['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][m-1]+' de '+a}
const SITU=Object.fromEntries(G.situaciones.map(x=>[x.id,{
 t:x.titulo,d:x.descripcion,il:x.ilustracion,c:x.color,n:x.nivel,
 p:x.palabras.map(i=>IDS[i]),f:x.frases.map(f=>[f.de,f.es,f.momento])
}]));
const semanaClave=()=>isoWeek();
function temaSemana(){
 const key=semanaClave(),id=weeklyTopic(G.situaciones,nivJug(),S.g,key);
 if(S.g.week?.key!==key){S.g.week={key,id};guardar()}
 return id;
}
const byLemma=new Map(PAL.map(p=>[p.w,p]));
const discoveryDecks=Object.fromEntries(Object.entries(SITU).map(([id,situation])=>[
 id,[...situation.p.map(key=>POR[key]),...situationExtras[id].map(word=>byLemma.get(word))].filter(Boolean)
]));
const situationFeed=id=>discoverySituation(discoveryDecks[id],nivJug(),S.w);
const sitPalNivel=id=>discoveryOrder(situationFeed(id),nivJug(),S.w,[],extraReview());
const sitPalabras=id=>(SITU[id]?SITU[id].p:[]).map(x=>POR[x]).filter(Boolean);
const nivIdx=n=>Math.max(0,NIV6.indexOf(n==='A0'?'A1':n));
const chuletas=()=>Object.keys(SITU).filter(id=>(S.g.mis[id]||0)>=3);
function pasoMis(id,k){const m=S.g.mis;if((m[id]||0)>=k)return;m[id]=k;if(k===3)fiesta({k:'chuleta',id},1);guardar()}
function refSitu(){
 for(const d of capa.querySelectorAll('[data-situ]')){
  const y=d.querySelector('.cuerpo')?.scrollTop||0;
  d.innerHTML=htmlSitu(d.dataset.situ);
  d.querySelector('.cuerpo').scrollTop=y;
 }
}
function htmlWeekly(){
 if(S.g.temaNo===semanaClave())return '';
 const id=temaSemana();if(!id)return '';const s=SITU[id],m=S.g.mis[id]||0;
 return `<div class="temac"><button class="card weeklyc" data-a="situ" data-v="${id}" style="--mc:var(--${s.c})"><div><small>${ic('nota')} Tema de la semana</small><b>${esc(s.t)}</b><span>${m>=3?'Chuleta conseguida':m?m+' de 3 pasos · sigue cuando quieras':'Para tu nivel '+nivJug()+'. Consigue tu chuleta.'}</span>${m&&m<3?`<span class="mbar">${[0,1,2].map(k=>`<i class="${k<m?'on':''}"></i>`).join('')}</span>`:''}</div>${il(s.il)}</button><button class="mc-x" data-a="temaNo" aria-label="Ahora no: ocultar el tema de esta semana" title="Ahora no">${ic('x')}</button></div>`;
}
const filaSitus=()=>`<button class="aj" data-a="verSitus">${il('expresiones','mi')}<div><b>Situaciones de la vida real</b><small>Buscar piso, ir al médico, el tren…</small></div>${ic('sig')}</button>`;
// cada parte del selector abre su propia hoja: la de temas solo avisa si ahora ves una situación
function segTemas(){return `${S.g.sit&&SITU[S.g.sit]&&segTS==='temas'?`<div class="sit-on">${ic('pin')}<span>Ahora ves las palabras de <b>${esc(SITU[S.g.sit].t)}</b></span><button data-a="sitSalir">Volver a tus temas</button></div>`:''}`}
let segTS='temas';
// ---- selector de Descubre: tus temas o una situación, a un toque ----
// al cambiar, el foco vuelve al mismo botón (el lector dice el estado nuevo); sin aviso: el selector ya cambia a la vista
const spFoco=a=>{const b=document.querySelector(`.selpal [data-a=${a}]`);if(b)b.focus({preventScroll:true})};
function selPalabras(){
 const sit=SITU[S.g.sit],ult=SITU[S.g.sitUlt];
 const t=`<button class="sp-b${sit?'':' on'}" data-a="spTemas" aria-pressed="${!sit}" aria-label="${sit?'Ver las palabras de tus temas':'Palabras de tus temas'}">${ic('rejilla')}<span>Temas</span></button>`;
 const s=`<button class="sp-b${sit?' on':''}" data-a="spSitu" aria-pressed="${!!sit}" aria-label="${sit?'Palabras de '+esc(sit.t):ult?'Ver las palabras de '+esc(ult.t):'Elegir una situación'}">${ic('pin')}<span>Situaciones</span></button>`;
 const info=selectorLabel(sit?.t,S.seguir,TEMAS_SEL());
 const inf=`<button class="sp-info" data-a="spMenu" aria-label="${sit?'Situación: '+esc(sit.t)+'. Cambiar de situación':esc(info)+'. Elegir temas'}"><span>${esc(info)}</span>${ic('abajo')}</button>`;
 return `<div class="selwrap"><div class="selpal" role="group" aria-label="Qué palabras ves">${t}${s}</div>${inf}</div>`;
}
function hSitu(){
 abrirHoja(`${segTemas()}<h3>¿En qué situación estás?</h3><p class="mut">Elige una y tus palabras saldrán solo de ahí. Cada una tiene su chuleta con las frases clave.</p>
 <div class="grupo sitl">${Object.keys(SITU).map(id=>{const s=SITU[id],m=S.g.mis[id]||0,on=S.g.sit===id;return `<div class="aj sitf${on?' on':''}"><button class="sitm" data-a="sitElegir" data-v="${id}" aria-pressed="${on}">${il(s.il,'mi')}<div><b>${esc(s.t)}</b><small>${nivJug()} · ${situationFeed(id).length} palabras · ${m>=3?'chuleta conseguida':m?m+' de 3 pasos':'chuleta en 3 pasos'}</small></div>${on?ic('check','sit-ck'):''}</button><button class="sit-mis" data-a="situ" data-v="${id}">Chuleta</button></div>`}).join('')}</div>
 ${S.g.sit?`<button class="btn sec" data-a="sitSalir" style="margin-top:14px">Volver a tus temas</button>`:`<button class="btn" data-a="cerrarHoja" style="margin-top:14px">Listo</button>`}`);
 hoja.dataset.tipo='temas';
}
function htmlSitu(id){
 const s=SITU[id],m=S.g.mis[id]||0,ps=sitPalabras(id),pn=sitPalNivel(id),resto=ps.filter(p=>!pn.includes(p)),sem=temaSemana()===id,nj=nivJug(),dif=nivIdx(s.n)>nivIdx(nj);
 const P=[['Conoce las palabras','Tarjetas con las '+pn.length+' palabras de tu nivel'],['Juega con ellas','10 preguntas · acierta 8'],['¿Qué dirías?',s.f.length+' momentos reales · acierta 5'+(nivIdx(nj)?'':' · 2 opciones')]];
 return `${tb(s.t)}<div class="cuerpo"><div class="heroc">${il(s.il)}<div><h1>${esc(s.t)}</h1><p>${esc(s.d)}</p></div></div>
 ${sem?`<span class="chip misw">${ic('nota')} Tema de esta semana</span>`:''}${dif?`<p class="mut sit-niv">Es de nivel ${s.n} y tú vas por ${nj}. Puedes probarla igual: empiezas por las palabras más fáciles.</p>`:''}
 <h2 class="etq">La chuleta, en 3 pasos</h2><div class="grupo">${P.map(([t,d],k)=>{const est=k<m?'hecho':k===m?'ahora':'cerrado';return `<button class="aj paso ${est}" data-a="misPaso" data-v="${id}|${k+1}"><span class="pn">${k<m?ic('check'):k+1}</span><div><b>${t}</b><small>${d}</small></div>${est==='cerrado'?ic('candado'):ic('sig')}</button>`}).join('')}</div>
 ${m>=3?`<button class="btn" data-a="chuleta" data-v="${id}">${ic('nota')} Ver tu chuleta</button>`:`<div class="premio">${ic('nota')}<span><b>Premio:</b> la chuleta con las ${s.f.length} frases clave para ese momento, con su audio.</span></div>`}
 <button class="btn sec" data-a="sitFeed" data-v="${id}" style="margin-top:12px">${ic('chispa')} Deslizar estas palabras</button>
 <h2 class="etq">Para tu nivel · ${pn.length} palabras</h2>${pn.map(filaPal).join('')}${resto.length?`<h2 class="etq">Para más adelante · ${resto.length}</h2>${resto.map(filaPal).join('')}`:''}</div>`;
}
function abrirSitu(id){const d=abrir(htmlSitu(id));d.dataset.situ=id}
function abrirChuleta(id){
 const s=SITU[id],ok=(S.g.mis[id]||0)>=3,ps=sitPalabras(id);
 abrir(`${tb('Chuleta')}<div class="cuerpo"><div class="chu-cab" style="--mc:var(--${s.c})">${il(s.il)}<div><small>${ic('nota')} Chuleta</small><h1>${esc(s.t)}</h1><p>${ok?'Las frases clave para ese momento. Toca para escucharlas.':'La consigues en 3 pasos, cuando quieras.'}</p></div></div>
 ${ok?'':`<button class="btn" data-a="situ" data-v="${id}" style="margin-bottom:6px">Ver los pasos</button>`}
 <h2 class="etq">Frases clave</h2><div class="grupo">${s.f.map((f,k)=>ok?`<div class="chu-f"><div><b lang="de">${esc(f[0])}</b><span>${esc(f[1])}</span></div><button class="rb" data-a="oirF" data-v="${id}|${k}" aria-label="Escuchar">${ic('alt')}</button></div>`:`<div class="chu-f borrosa" aria-hidden="true"><div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div></div>`).join('')}</div>
 ${ok?`<h2 class="etq">Palabras clave</h2>${ps.map(filaPal).join('')}`:''}</div>`);
}
function htmlChuletas(){
 const ids=Object.keys(SITU).sort((a,b)=>((S.g.mis[b]||0)>=3)-((S.g.mis[a]||0)>=3));
 return `<p class="mut" style="margin:6px 2px 14px">Cada situación tiene su chuleta con las frases clave para ese momento. La consigues en 3 pasos, cuando quieras.</p><div class="grupo">${ids.map(id=>{const s=SITU[id],m=S.g.mis[id]||0,ok=m>=3;return `<button class="aj" data-a="chuleta" data-v="${id}">${il(s.il,'mi')}<div><b>${esc(s.t)}</b><small>${ok?s.f.length+' frases clave':m+' de 3 pasos'}</small></div>${ok?ic('sig'):ic('candado')}</button>`}).join('')}</div>`;
}
// ---- «¿Qué dirías?»: paso 3 de cada situación ----
let DQ=null;
function abrirDirias(id){DQ={id,i:0,ok:0,o:mezclar(SITU[id].f.map((_,k)=>k))};abrir('<div class="quiz" id="dir"></div>','arriba');pintaDir()}
function pintaDir(){
 const el=$('#dir');if(!el||!DQ)return;const s=SITU[DQ.id];if(DQ.i>=DQ.o.length)return finDir();
 const k=DQ.o[DQ.i],f=s.f[k];DQ.ops=mezclar([k,...mezclar(s.f.map((_,j)=>j).filter(j=>j!==k)).slice(0,optionCount(nivJug())-1)]);DQ.resp=0;
 el.innerHTML=`<div class="qtop"><button class="rb" data-a="cerrar" aria-label="Salir">${ic('x')}</button><div class="pbar"><b style="width:${DQ.i/DQ.o.length*100}%"></b></div><span class="cnt">${DQ.i+1}/${DQ.o.length}</span></div>
 <span class="modo">¿Qué dirías? · ${esc(s.t)}</span>
 <div class="prompt"><p class="q dq">${esc(f[2])}</p></div>
 <div class="ops">${DQ.ops.map((j,n)=>`<button class="op" data-a="dirResp" data-v="${n}" lang="de">${esc(s.f[j][0])}</button>`).join('')}</div>`;
}
function dirResp(n){
 if(!DQ||DQ.resp)return;DQ.resp=1;const k=DQ.o[DQ.i],bien=DQ.ops[n]===k,f=SITU[DQ.id].f[k];if(bien)DQ.ok++;
 document.querySelectorAll('#dir .op').forEach((b,j)=>{if(DQ.ops[j]===k){b.classList.add('ok');b.insertAdjacentHTML('afterbegin',ic('check'))}else if(j===n){b.classList.add('ko');b.insertAdjacentHTML('afterbegin',ic('x'))}else b.classList.add('off')});
 $('#dir').insertAdjacentHTML('beforeend',`<div class="fb ${bien?'':'mal'}" role="status"><div class="r"><i>${ic(bien?'check':'x')}</i>${bien?elegir(['¡Eso es!','¡Perfecto!','¡Así se dice!']):'Casi. Lo natural sería:'}</div><div class="pw" lang="de"><span>${esc(f[0])}</span><button class="rb" data-a="oirF" data-v="${DQ.id}|${k}" aria-label="Escuchar">${ic('alt')}</button></div><p>${esc(f[1])}</p><button class="btn" data-a="dirSig">${DQ.i+1>=DQ.o.length?'Ver resultado':'Siguiente'}</button></div>`);
 const b=$('#dir .fb .btn');if(b)b.focus({preventScroll:true});
}
function finDir(){
 const s=SITU[DQ.id],ok=DQ.ok>=5;if(ok)pasoMis(DQ.id,3);revisar();
 $('#dir').innerHTML=`<div class="fin">${il(ok?'trofeo':s.il)}<h1>${ok?'¡Chuleta conseguida!':'Casi'}</h1><p class="mut">${ok?'La chuleta de «'+esc(s.t)+'» ya está en tu mochila.':'Necesitas 5 de 6. Las frases son siempre las mismas: vuelve a intentarlo.'}</p>
 <div class="cifras"><div><b>${DQ.ok}</b><span>aciertos</span></div><div><b>${DQ.o.length}</b><span>momentos</span></div><div><b>${chuletas().length}</b><span>${chuletas().length===1?'chuleta':'chuletas'}</span></div></div>
 <div style="margin-top:auto;display:grid;gap:12px">${ok?'':`<button class="btn" data-a="dirOtra" data-v="${DQ.id}">Reintentar</button>`}<button class="btn ${ok?'':'sec'}" data-a="finQ" data-v="">Terminar</button></div></div>`;
}
const A={
 verSitus:()=>{segTS='situ';hSitu()},
 spMenu:()=>{if(S.g.sit){segTS='situ';hSitu()}else{segTS='temas';hTemas()}},
 spTemas:()=>{if(!S.g.sit)return;S.g.sitUlt=S.g.sit;S.g.sit='';guardar();pintar();spFoco('spTemas')},
 spSitu:()=>{if(S.g.sit)return;if(SITU[S.g.sitUlt]){S.g.sit=S.g.sitUlt;guardar();pintar();return spFoco('spSitu')}segTS='situ';hSitu()},
 sitElegir:v=>{S.g.sitUlt=S.g.sit=v;guardar();temasCambio=true;cerrarHoja();if(tab!=='descubre')A.tab('descubre');},
 sitSalir:()=>{if(S.g.sit)S.g.sitUlt=S.g.sit;S.g.sit='';guardar();temasCambio=true;segTS='temas';cerrarHoja();aviso('Vuelves a tus temas')},
 sitFeed:v=>{S.g.sitUlt=S.g.sit=v;guardar();temasCambio=true;if(tab==='descubre'){capa.innerHTML='';pintar()}else A.tab('descubre');spFoco('spSitu')},
 situ:v=>{cerrarHoja();abrirSitu(v)},
 misPaso:v=>{const[id,k]=v.split('|'),n=+k,m=S.g.mis[id]||0,s=SITU[id];if(n>m+1)return aviso('Haz primero el paso '+(n-1));
  if(n===1)abrirTarjetas(sitPalNivel(id),{titulo:s.t,mis:id,orden:1});
  else if(n===2)nuevaPartida({modo:'mezcla',pool:sitPalNivel(id),targetLevel:nivJug(),n:10,vidas:3,mis:id,titulo:s.t});
  else abrirDirias(id)},
 temaNo:()=>{S.g.temaNo=semanaClave();guardar();pintar();document.querySelector('.rapida')?.focus();aviso('Vale. La semana que viene te proponemos otro tema.')},
 dirResp:v=>dirResp(+v),
 dirSig:()=>{if(DQ){DQ.i++;pintaDir()}},
 dirOtra:v=>{cerrar();abrirDirias(v)},
 oirF:v=>{const[id,k]=v.split('|');if(SITU[id])decir(SITU[id].f[+k][0])},
 chuleta:v=>{cerrarHoja();abrirChuleta(v)},

 irRS:()=>{cerrarHoja();A.subR('suiza')},
 selloVer:v=>{const ci=+v,E=RS[ci];if(!rsHecha(ci))return aviso(rsAb(ci)?'Termina la etapa '+(ci+1)+' de la Ruta suiza para conseguirlo':ci&&!rsAbierta()?'La Ruta suiza se abre con el verde (B1)':'Termina primero la etapa '+ci+' de la Ruta suiza');
  abrirHoja(`<div class="f-sello">${sello(ci,'xl')}</div><h3>Sello de ${esc(E.n)}</h3><p class="mut" style="font-weight:600">${esc(E.l)} · ${esc(E.t)}</p><p class="mut" style="margin-top:6px">${esc(E.d)}</p><button class="btn sec" data-a="irRS" style="margin-top:18px">Ver la Ruta suiza</button>`)},
 medallas:()=>abrirMedallas(),
 medalla:v=>hMedalla(v),

 postalUsar:v=>{S.perfil.fondo=v;guardar();cerrarHoja();aviso('Fondo cambiado');if(tab==='descubre')pintar();},
 postal:v=>{const fin=v==='fin',ci=fin?'fin':+v,ok=fin?postalesN()>=LUGARES.length:postalHecha(ci);if(!ok)return aviso(fin?'Termina toda la Ruta para conseguirla':'Termina la etapa '+(ci+1)+' de la Ruta para conseguirla');const L=fin?POSTAL_FIN:LUGARES[ci],F=FONDOS.find(f=>f.id===L.f);
  abrirHoja(`<div class="postal-hoja">${postalHTML(ci)}<h3 style="margin-top:16px">${fin?'Has recorrido toda Suiza':'Grüsse aus '+esc(L.n)}</h3><p class="mut">${esc(L.d)}</p><p class="f-fondo">${ic('imagen')}<span>Fondo: <b>${F?F.t:''}</b></span></p><div class="dos" style="margin-top:16px"><button class="btn sec" data-a="cerrarHoja">Cerrar</button><button class="btn" data-a="postalUsar" data-v="${L.f}" ${S.perfil.fondo===L.f?'disabled':''}>${S.perfil.fondo===L.f?'Es tu fondo':'Usar de fondo'}</button></div></div>`,true)},
 fondoBloq:v=>{const ci=LUGARES.findIndex(L=>L.f===v);aviso(ci>=0?'Termina la etapa '+(ci+1)+' de la Ruta para conseguir la postal de '+LUGARES[ci].n:'Termina toda la Ruta para conseguir este fondo')},

 fiestaSig:()=>cerrarHoja(),
 estados:()=>hEstados(),
 masRepaso:()=>{S.aj.reviewLevel=extraReview()?'':nivJug();guardar();refrescar();$('[data-a=masRepaso]')?.focus({preventScroll:true})},
 practicarNivel:()=>{
  const level=nivSig();if(!level)return;
  const pending=alternateTopics(palNivel(level).filter(p=>!(S.w[p.id]?.c>=3)).sort((a,b)=>(S.w[b.id]?.c||0)-(S.w[a.id]?.c||0))).slice(0,20);
  nuevaPartida({modo:'mezcla',pool:pending,practiceLevel:true,n:10,vidas:3,targetLevel:level,titulo:'Practica '+level});
 },
 examen:v=>v===nivSig()&&sabesDe(palNivel(v))>=examGoal(palNivel(v).length)&&nuevaPartida({modo:'mezcla',pool:examWords(palNivel(v),S.w),targetLevel:v,n:10,vidas:3,examen:v,titulo:'Examen de '+v}),

 subR:v=>{
  subR=v;
  try{localStorage.setItem('diccio.route',v)}catch{}
  if(tab!=='ruta')return A.tab('ruta');
  pintar();$('.camino [aria-selected=true]')?.focus({preventScroll:true});
 },
 tab:v=>navigate(sectionPath(v)),
 cerrar:()=>cerrar(),
 sigPal:()=>{const fe=$('#feed');if(fe)fe.scrollBy({top:fe.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},
 cerrarHoja:()=>cerrarHoja(),
 si:()=>{const f=alConfirmar;alConfirmar=null;cerrarHoja();if(f)f()},
 frase:(_,button)=>toggleExample(button),
 decir:(v,button)=>{const p=POR[v];if(p)decir(button?.classList.contains('fi-pr')?sheetSpeech(p):spoken(p))},
 oir:()=>{if(Q&&Q.p)decir(spoken(Q.p.w))},
 info:v=>hInfo(v),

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
 enLista:(v,b)=>{const k=v.indexOf('|'),l=S.listas.find(x=>x.id===v.slice(0,k)),id=v.slice(k+1);if(!l)return;const on=!l.ids.includes(id);l.ids=on?[id,...l.ids]:l.ids.filter(x=>x!==id);guardar();b.setAttribute('aria-pressed',on);b.querySelector('small').textContent=visibles(l.ids).length+' palabras';if(l.id==='repaso')marcarGuardar(id,on)},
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
 jugarCat:v=>nuevaPartida({modo:'mezcla',pool:practiceWords(v),targetLevel:nivJug(),n:10,vidas:3}),
 tarjCat:v=>abrirTarjetas(practiceWords(v),{titulo:CATS[v].t}),
 jugarIds:v=>{const p=ids(v);nuevaPartida({modo:'mezcla',pool:p,n:Math.min(10,Math.max(5,p.length)),vidas:3})},
 tarjIds:v=>abrirTarjetas(ids(v)),
 listas:()=>irBolsillo('listas'),lista:v=>abrirLista(v),propias:()=>irBolsillo('mias'),hist:()=>irBolsillo('vistas'),nuevaPal:()=>abrirNueva(),
 borrarLista:v=>{const l=S.listas.find(x=>x.id===v);if(l)confirmar('¿Borrar «'+esc(l.n)+'»?','Las palabras no se borran, solo la lista.','Borrar',()=>{S.listas=S.listas.filter(x=>x.id!==v);guardar();cerrar();const c=$('#lls');if(c)c.innerHTML=htmlListas()})},
 tipoP:(v,b)=>document.querySelectorAll('#tp button').forEach(x=>x.setAttribute('aria-pressed',x===b)),
 tarjetas:()=>{const r=paraRepasar();abrirTarjetas(r.length?r:discoveryOrder(mezclar(pool()),nivJug(),S.w,[],extraReview()),{orden:!r.length,titulo:r.length?'Para repasar':'Tarjetas'})},
 fallos:()=>{const f=fallos();if(!f.length)return aviso('Todavía no tienes fallos. ¡Sigue así!');nuevaPartida({modo:'mezcla',pool:f,n:Math.min(10,Math.max(5,f.length)),vidas:3})},
 test:()=>{cerrarHoja();abrirTest()},
 testCompleto:()=>{cerrarHoja();abrirTest([],8)},

 reto:v=>nuevaPartida({modo:'mezcla',pool:gamePool('mezcla'),targetLevel:nivJug(),reto:v,n:v==='cero'?15:1e9,vidas:v==='cero'?1:3}),
 modo:v=>nuevaPartida({modo:v,pool:gamePool(v),targetLevel:nivJug(),n:10,vidas:3}),
 resp:v=>responder(+v),
 sigQ:()=>{const f=$('#quiz .fb');if(f)f.remove();siguiente()},
 otra:()=>{const c=Q?Q.cfg:null;cerrar();if(c)c.test?abrirTest(c.orden,c.perLevel):c.practiceLevel?A.practicarNivel():nuevaPartida(c)},
 finQ:()=>cerrar(),
 girar:()=>{const c=$('#tarj .cara');if(c)c.classList.toggle('vuelta')},
 tarjSi:()=>{if(!T)return;const p=T.ps[T.i];if(!p)return;const w=ws(p.id);w.c=Math.min(5,w.c+1);w.ok++;w.d=correctDays(w.d,[hoy()]);T.sabe++;T.i++;guardar();pintaTarj()},
 tarjNo:()=>{if(!T)return;const p=T.ps[T.i];if(!p)return;const w=ws(p.id);w.c=0;T.otra.push(p);T.i++;guardar();pintaTarj()},
 tarjOtra:()=>{const r=T.otra,o=T.o;cerrar();abrirTarjetas(r,{titulo:o.titulo})},
 rsWords:v=>regionalCards(+v),
 rsCards:v=>{
  const [ci,b]=v.split('|').map(Number),e=RS[ci];
  if(!rsAb(ci)||!e.blocks[b])return;
  cerrarHoja();
  abrirTarjetas(e.w.slice(b*10,b*10+10).map(id=>POR[id]),{titulo:e.blocks[b],orden:1});
 },
 nodoS:v=>jugarSuiza(...v.split('|').map(Number)),
 nodo:v=>{const[ci,i]=v.split('|').map(Number),h=S.camino[ci]||0;if(!capAbierto(ci))return aviso('Termina primero la etapa '+ci);if(i>h)return aviso('Termina primero el juego anterior');jugarNodo(ci,i)},
 fuentes:()=>abrir(tb('Fuentes del vocabulario')+vocabularySources(),'vocab-sources'),
 ajustes:()=>abrirAjustes(),estilos:()=>abrirEstilos(),fondos:()=>abrirFondos(),avisos:()=>navigate('/yo/notificaciones'),instalar:()=>abrirInstalar(),
 sw:v=>{S.aj[v]=!S.aj[v];if(v==='quieto'){aplicarTema();const el=$('#fondo');if(el)el.innerHTML=escena(S.perfil.fondo)}guardar();repAj()},
 swSuizo:()=>{S.perfil.suizo=S.perfil.suizo==='no'?'si':'no';guardar();repAj()},

 ajDiaN:v=>{S.perfil.dia=+v;guardar();repAj();if(hoja.classList.contains('on')){cerrarHoja();aviso('Objetivo: '+v+' palabras al día')}if(tab==='yo')refrescar();else actMeta()},
 ajVel:v=>{S.aj.vel=+v;guardar();repAj()},
 tema:v=>{S.aj.tema=v;guardar();aplicarTema();const e=$('#est');if(e)e.innerHTML=htmlEstilos();repAj()},
 estilo:v=>{S.aj.estilo=v;guardar();aplicarTema();const e=$('#est');if(e)e.innerHTML=htmlEstilos();repAj()},
 fotoElegir:choosePhoto,fotoQuitar:removePhoto,
 fondo:v=>{S.perfil.fondo=v;guardar();const e=$('#fds');if(e)e.innerHTML=htmlFondos();repAj();aviso('Fondo cambiado')},
 swSeguir:(v,b)=>{const on=!S.seguir.includes(v);S.seguir=on?[...S.seguir,v]:S.seguir.filter(x=>x!==v);guardar();temasCambio=true;b.setAttribute('aria-checked',on);refTodos()},
 swAviso:()=>{S.perfil.aviso.on=!S.perfil.aviso.on;guardar();repAv()},
 swPal:()=>{S.perfil.aviso.npal=!S.perfil.aviso.npal;guardar();repAv();if(S.perfil.aviso.npal&&remotePush())void enableDeviceAlerts()},
 avPal:v=>{S.perfil.aviso.pal=notificationSettings({pal:v}).pal;guardar();repAv()},
 avQue:v=>{S.perfil.aviso.que=v;NOTI_P=null;guardar();repAv()},
 otraNoti:()=>{NOTI_P=palNoti(NOTI_P?.id);repAv()},
 avisosLocal:async()=>{if(!alertsEnabled(sessionUser.id))return enableDeviceAlerts();try{aviso(await toggleAlerts(sessionUser.id,accounts.client));repAv();checkAlerts()}catch{aviso('No se pudieron configurar los avisos en este dispositivo.')}} ,
 cmpHoja:openComparison,
 cmpG:selectComparison,
 temasFeed:hTemas,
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
 onbSkipAlerts:()=>{if(needsAlertPermission()&&!activating){O.d.aviso.npal=false;A.onbSig()}},
 onbSig:()=>{if(needsAlertPermission())return activateOnboardingAlerts();if(O.i>=PASOS.length-1)return terminarOnb();O.i++;if(PASOS[O.i].k==='cuenta'&&S.cuenta)O.i++;pintaOnb()},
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
  const g=s=>($(s,f).value||'').trim(),w=g('#pw'),es=g('#pe');if(!w||!es)return;if(/\s/.test(w)){aviso('Escribe una sola palabra en alemán.');return}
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
 cargar(d);propiasActivas().forEach(p=>{POR[p.id]=p});
 aplicarTema();
 document.querySelectorAll('#barra .ico').forEach(s=>{s.innerHTML=ic(s.dataset.i)});
 voces();if(TTS)try{speechSynthesis.onvoiceschanged=voces}catch(e){}
 irTab(location.pathname.split('/')[1]||'descubre');
 if(!S.onb)abrirOnb();
 route();
 pantallaCarga();
}

// Adapter between the reference interaction engine, browser routes and real accounts.
let adminVisible=false;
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
preguntar=()=>nextQuestion(Q,Q.rs?PAL:Q.targetLevel?studyPool(PAL.filter(p=>S.perfil.suizo!=='no'||p.cat!=='suizo'),Q.targetLevel):PAL.filter(p=>S.perfil.suizo!=='no'||p.cat!=='suizo'),!!vozDE);
terminada=()=>gameFinished(Q);
const referenceGame=nuevaPartida;
nuevaPartida=function(options){if(!nextQuestion({...options,i:0,usadas:[]},PAL,!!vozDE))return aviso('No hay suficientes palabras distintas para este juego. Prueba con tarjetas u otro tema.');return referenceGame({...options,moreReview:extraReview()})};
const referenceNode=jugarNodo;
jugarNodo=function(chapter,index){if(CAPITULOS[chapter].cat==='suizo'&&S.perfil.suizo==='no')return aviso('Activa el suizo alemán en Ajustes para jugar esta etapa.');return referenceNode(chapter,index)};
const referenceSeen=verPalabra;
const referenceMeta=actMeta;
actMeta=function(){referenceMeta();document.querySelectorAll('button.anillo').forEach(button=>button.setAttribute('aria-label',`Objetivo de hoy: ${Math.min(S.dia.vistas.length,S.perfil.dia)} de ${S.perfil.dia} palabras`))};
verPalabra=function(word){
 if(!sessionUser||document.hidden||$('#onb')||capa.lastElementChild||hoja.classList.contains('on')||tab!=='descubre')return;
 referenceSeen(word);
 let announcer=$('#word-announcement');if(!announcer){announcer=document.createElement('div');announcer.id='word-announcement';announcer.className='sr-only';announcer.setAttribute('role','status');announcer.setAttribute('aria-atomic','true');app.append(announcer)}
 announcer.innerHTML=`<span lang="de">${esc(spoken(word))}. ${esc(extra(word))}.</span> ${esc(word.es)}. ${esc(word.nota)} ${esc(altTxt(word))}`;
 [...document.querySelectorAll('#feed article')].forEach((node,index)=>{node.inert=index!==iVista;node.setAttribute('aria-hidden',String(index!==iVista))});
};
for(const [name,correct]of [['tarjSi',true],['tarjNo',false]]){const original=A[name];A[name]=()=>{if(T?.ps[T.i]){const p=T.ps[T.i];persistence.answer(p.id,correct,'tarjetas');S.stats.r++;if(correct)S.stats.ok++;else ws(p.id).ko++;}original()};}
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
A.adminPanel=()=>{if(adminVisible)navigate('/admin')};
function leaveAdmin(){
 accountReturn='/yo';sessionStorage.setItem('diccio:return',accountReturn);
 navigate('/yo',true);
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
  if(path==='/admin'){
   if(!sessionReady)return;
   irTab('yo');
   if(!adminVisible){history.replaceState(null,'','/yo');accountReturn='/yo';sessionStorage.setItem('diccio:return','/yo');return}
   const refresh='<button class="rb" data-refresh aria-label="Actualizar panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10a8 8 0 1 0-1 6M20 4v6h-6"/></svg></button>';
   const layer=abrir(tb('Administración',refresh)+'<div class="da-body"></div>','da-panel');
   mountDashboard(layer,accounts.client,PAL,()=>{adminVisible=false;leaveAdmin();aviso('Acceso restringido')});
   return;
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
 if(top?.classList.contains('da-panel'))return leaveAdmin();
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
 const before=JSON.stringify([S.seguir,S.propias,S.perfil.fondo,nivJug(),S.g.sit,S.aj.trad,S.aj.color]),account=S.cuenta,base=BASE();S={...base,...value,g:{...base.g,...value.g},perfil:{...base.perfil,...value.perfil},aj:{...base.aj,...value.aj},cuenta:account};migrateLevel(S);
 propiasActivas().forEach(p=>POR[p.id]=p);aplicarTema();voces();if(before!==JSON.stringify([S.seguir,S.propias,S.perfil.fondo,nivJug(),S.g.sit,S.aj.trad,S.aj.color]))temasCambio=true;
 if(!Q&&!O){refrescar();document.querySelectorAll('#feed [data-a=marcar]').forEach(b=>{const on=S.listas[0].ids.includes(b.dataset.v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);const label=b.querySelector('span');if(label)label.textContent=on?'Guardada':'Guardar'})}
},onStatus:message=>{const node=$('#sync-status');if(node)node.textContent=message}});
let requestedWord=new URLSearchParams(location.search).get('palabra');
function checkAlerts(){
 if(remotePush()||!sessionReady||!sessionUser||!S.onb||!accounts.session)return;
 const date=new Date();
 deliverLocal(PAL,S,sessionUser.id,date,fecha(date)).catch(()=>{});
}
setInterval(checkAlerts,20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkAlerts()});
const accounts=createAccounts({onStatus:aviso,onSignedOut:()=>{adminVisible=false;FIESTAS=[];setPhoto(null);sessionUser=null;S.cuenta=null;persistence.logout();capa.innerHTML='';welcome();history.replaceState(null,'','/');},onSession:async(session,client)=>{
 const user=session.user,changed=user.id!==sessionUser?.id;sessionUser=user;sessionReady=false;adminVisible=false;
 if(changed)capa.querySelector('.da-panel')?.remove();
 const owner=await showAdminEntry(user).catch(()=>false);
 if(sessionUser?.id!==user.id)return;
 adminVisible=owner;
 if(changed){setPhoto(null);const stored=await photoStore(user.id).catch(()=>null);if(sessionUser?.id!==user.id)return;setPhoto(stored)}
 const identity={correo:user.email,formas:[...new Set((user.identities||[]).map(i=>i.provider==='email'?'correo':i.provider))],desde:(user.created_at||new Date().toISOString()).slice(0,10)};
 if(!identity.formas.length)identity.formas=['correo'];
 S.cuenta=identity;await persistence.connect(client,session);S.cuenta=identity;sessionReady=true;
 if(changed)checkSubscription(user.id,client).then(repAv).catch(()=>{});
 capa.querySelectorAll('.acceso').forEach(x=>x.remove());
 O=null;$('#onb')?.remove();$('#barra').hidden=false;
 const initialPath=accountReturn||'/descubre';
 if(initialPath==='/admin'){accountReturn='/yo';sessionStorage.setItem('diccio:return','/yo')}
 navigate(initialPath,true);
 if(!S.onb)abrirOnb();
 else if(requestedWord&&PAL.some(p=>p.id===requestedWord)){hInfo(requestedWord);requestedWord=null}
 checkAlerts();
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
A.accSalir=()=>confirmar('¿Cerrar sesión?','Tu progreso queda guardado en tu cuenta. Tendrás que entrar de nuevo para usar Diccio.','Cerrar sesión',()=>operation(async()=>{await persistence.flush();await disableAlerts(sessionUser.id,accounts.client).catch(()=>{});await accounts.logout();await persistence.logout();S=BASE();sessionUser=null;capa.innerHTML='';aplicarTema();navigate('/',true);aviso('Has cerrado sesión')}));
A.accDescargar=()=>operation(async()=>{
 await persistence.pull();
 const data={app:'Diccio de latido.ch',fecha:new Date().toISOString(),cuenta:sessionUser?{id:sessionUser.id,correo:sessionUser.email}:null,progreso:{...S,cuenta:undefined}};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='diccio-mis-datos.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
A.accEliminar=()=>confirmar('¿Eliminar tus datos de Diccio?','Se borrarán tus palabras, listas y progreso de Diccio. Se conservará la identidad de acceso compartida para no afectar a Latido u otras apps. No se puede deshacer.','Eliminar datos',()=>operation(async()=>{await accounts.request({action:'delete_data'},true);await disableAlerts(sessionUser.id,accounts.client).catch(()=>{});await photoStore(sessionUser.id,null).catch(()=>{});setPhoto(null);persistence.reset();await accounts.logout();await persistence.logout();S=BASE();sessionUser=null;capa.innerHTML='';navigate('/',true);aviso('Tus datos de Diccio se han eliminado')}));
A.borrar=()=>confirmar('¿Borrar todo tu progreso?','Se borrarán tus palabras, listas, rachas y ajustes de Diccio en este dispositivo y, con sesión, en tu cuenta.','Borrar todo',()=>operation(async()=>{const reset=accounts.session?await accounts.request({action:'delete_data'},true):{resetAt:Date.now()};const account=S.cuenta;persistence.reset();S=BASE();S._sync={resetAt:reset.resetAt,clocks:{},deleted:{lists:{},words:{}},events:{}};S.cuenta=account;guardar();capa.innerHTML='';navigate('/descubre');abrirOnb()}));
F.password=form=>operation(async()=>{const values=new FormData(form);if(values.get('password')!==values.get('repeat'))throw new Error('Las contraseñas no coinciden.');await accounts.password(values.get('password'));capa.innerHTML='';navigate('/yo');aviso('Contraseña guardada');},form.querySelector('[role=alert]'));
function resetPassword(){capa.innerHTML='';abrir(`${banda}${tb('Nueva contraseña')}<div class="cuerpo"><p>Si utilizas esta identidad en Latido u otra app, la nueva contraseña servirá también allí.</p><form data-f="password"><label class="campo">Contraseña<input class="inp" name="password" type="password" minlength="8" autocomplete="new-password" required></label><label class="campo">Repite la contraseña<input class="inp" name="repeat" type="password" minlength="8" autocomplete="new-password" required></label><p role="alert" class="ac-error"></p><button class="btn">Guardar contraseña</button></form></div>`,'acceso');}
// User-created words can be removed from their own details sheet.
const referenceInfo=hInfo;
hInfo=function(id){referenceInfo(id);if(S.propias.some(p=>p.id===id))hoja.querySelector('.panel')?.insertAdjacentHTML('beforeend',`<button class="btn sec" data-a="deleteWord" data-v="${esc(id)}" style="margin-top:12px">Eliminar esta palabra</button>`)};
A.deleteWord=id=>confirmar('¿Eliminar esta palabra?','Se quitará de tus listas y de tu progreso.','Eliminar palabra',()=>{S.propias=S.propias.filter(p=>p.id!==id);S.hist=S.hist.filter(h=>h[0]!==id);S.listas.forEach(l=>l.ids=l.ids.filter(x=>x!==id));delete S.w[id];delete POR[id];guardar();cerrarHoja();refrescar()});
const nativeOwn=F.propia,nativeList=F.nuevaLista;
F.propia=form=>{const before=S.propias.length;nativeOwn(form);if(S.propias.length>before){const p=S.propias.at(-1),old=p.id;p.id='u'+crypto.randomUUID();delete POR[old];POR[p.id]=p;guardar();refrescar()}};
F.nuevaLista=form=>{const before=S.listas.length;nativeList(form);if(S.listas.length>before){S.listas.at(-1).id='l'+crypto.randomUUID();guardar()}};
const install=registerInstallation();
const offerKey='diccio:install:offered',offerInterval=7*24*60*60*1000;
let lastOffer=0;
function rememberOffer(){
 lastOffer=Date.now();
 try{localStorage.setItem(offerKey,String(lastOffer))}catch{}
}
function readOffer(){
 try{
  const saved=Number(localStorage.getItem(offerKey));
  // Older versions stored only a flag, without the date of the last offer.
  if(saved===1||saved>Date.now())rememberOffer();
  else if(Number.isFinite(saved))lastOffer=saved;
 }catch{}
}
readOffer();
window.addEventListener('storage',event=>{if(event.key===offerKey)readOffer()});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){
  readOffer();
  if($('#install-banner')&&Date.now()-lastOffer>=offerInterval)rememberOffer();
  renderInstallOffer();
 }
});
function dismissInstallOffer(){$('#install-banner')?.remove()}
function renderInstallOffer(){
 const state=installationState(),existing=$('#install-banner');
 const eligible=sessionUser&&sessionReady&&S.onb&&!O&&!$('#onb')&&!capa.lastElementChild&&!hoja.classList.contains('on')&&!Q&&!T&&!state.installed&&
  (existing||(!document.hidden&&Date.now()-lastOffer>=offerInterval));
 if(!eligible){existing?.remove();return}
 let banner=existing;
 if(!banner){
  banner=document.createElement('aside');banner.id='install-banner';banner.className='install-banner';banner.setAttribute('aria-label','Instalar Diccio');
  banner.innerHTML=`<div class="install-heading"><img src="/marca/icon-192.png" alt="" width="48" height="48"><div><h2>Diccio, a un toque</h2><p>Añádela a tu pantalla de inicio y abre tus palabras como una app.</p></div></div><div class="install-actions"><button class="btn" data-a="installNative"></button><button class="btn sec" data-a="installLater">Ahora no</button></div>`;
  app.append(banner);rememberOffer();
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
 ]:platform.brave&&platform.android?[
  'Abre el menú de <b>tres puntos ⋮</b> de Brave.',
  'Pulsa <b>Añadir a pantalla de inicio</b>. En algunas versiones se llama <b>Instalar y crear acceso directo</b>.',
  'Si aparece <b>Instalar</b>, elígelo. Si solo ves <b>Añadir</b>, confirma para crear el acceso directo.',
  'Abre <b>Diccio</b> desde el icono de tu pantalla de inicio.'
 ]:platform.brave?[
  'Pulsa el <b>icono de instalación</b> a la derecha de la barra de direcciones de Brave.',
  'Si no lo ves, abre el menú de Brave y elige <b>Guardar y compartir</b> → <b>Instalar Diccio</b>.',
  'Confirma con <b>Instalar</b>.'
 ]:platform.macSafari?[
  'Abre <b>diccio.latido.ch</b> en Safari.',
  'Pulsa <b>Compartir</b> en la barra de herramientas y elige <b>Añadir al Dock</b>.',
  'Confirma con <b>Añadir</b>. Después abre Diccio desde su icono.'
 ]:platform.android?[
  'Abre <b>diccio.latido.ch</b> en Chrome o Brave.',
  'Abre el menú de <b>tres puntos</b> y busca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.',
  'Confirma la instalación. Después abre Diccio desde su icono.'
 ]:[
  'Abre <b>diccio.latido.ch</b> en Chrome o Edge.',
  'Pulsa el <b>icono de instalación</b> de la barra de direcciones o abre el menú del navegador y busca <b>Instalar aplicación</b>.',
  'Confirma con <b>Instalar</b>. Si no aparece la opción, prueba con Chrome o Edge actualizados.'
 ];
 const video=platform.ios?`<details class="install-video"><summary>Ver el vídeo paso a paso</summary><p>El vídeo muestra Latido. Sigue estos pasos en <b>diccio.latido.ch</b> para añadir <b>Diccio</b>.</p><video data-src="/videos/install-ios.mp4" controls playsinline preload="none" aria-label="Vídeo de Latido: pasos para añadir Diccio a la pantalla de inicio"></video><p class="peque">Si no puedes ver el vídeo, sigue los pasos de arriba.</p></details>`:'';
 const guide=abrir(`${tb('Instalar Diccio')}<div class="cuerpo install-guide"><div class="heroc">${il('instalar')}<div><h1>Tus palabras, siempre a mano</h1><p>Añade Diccio a tu pantalla de inicio. Gratis y sin pasar por una tienda.</p></div></div>${state.installed?'<p class="install-note" role="status">Diccio ya está instalada en este dispositivo.</p>':`${platform.embedded?'<p class="install-note">Estás en el navegador de otra app. Abre su menú y elige abrir esta página en Safari o Chrome.</p>':''}<button class="btn" data-a="installNative" ${state.available?'':'hidden'}>Instalar Diccio</button><h2>${platform.ios?'En iPhone y iPad':platform.brave?(platform.android?'En Brave para Android':'En Brave para ordenador'):platform.macSafari?'En Safari, en tu Mac':platform.android?'En Android':'En tu ordenador'}</h2><ol class="install-steps">${steps.map(step=>`<li>${step}</li>`).join('')}</ol>${video}`}<p data-install-status role="status"></p><button class="btn sec" data-a="cerrar">Entendido</button></div>`);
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
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-a]');
 if(button&&!activeLayer&&app.contains(button)){
  const firstSituation=button.dataset.a==='spSitu'&&!S.g.sit&&!SITU[S.g.sitUlt];
  returnFocus=firstSituation?vista.querySelector('[data-a=spMenu]'):button;
 }
},true);
function restoreTrigger(){
 const d=returnFocus?.dataset;
 const same=d&&[...vista.querySelectorAll('[data-a]')].find(b=>b.dataset.a===d.a&&b.dataset.v===d.v);
 const target=returnFocus?.isConnected?returnFocus:same||$('#barra [aria-current=page]');
 target?.focus({preventScroll:true});
}
new MutationObserver(()=>{
 renderInstallOffer();
 syncStatusBar(app);
 const top=hoja.classList.contains('on')?hoja:capa.lastElementChild||$('#onb');
 const hideNav=!sessionUser||!sessionReady||!!O||!!$('#quiz,#tarj,#dir')||location.pathname==='/mi-cuenta'||!!capa.querySelector('.acceso,.da-panel');
 if($('#barra').hidden!==hideNav)$('#barra').hidden=hideNav;
 vista.inert=!!top;$('#barra').inert=!!top;
 [...capa.children].forEach(node=>node.inert=!!top&&node!==top);
 if(top===activeLayer&&(!top||top.contains(document.activeElement)))return;
 if(top){top.setAttribute('role','dialog');top.setAttribute('aria-modal','true');top.setAttribute('aria-label',top.querySelector('h1,h2,h3')?.textContent||'Diccio');const focus=(activeLayer?.classList.contains('vocab-sources')&&top.querySelector('[data-a=fuentes]'))||top.querySelector('input,button,a[href],[tabindex="0"]');focus?.focus({preventScroll:true});}
 else {restoreTrigger();if(tab==='descubre'){iVista=-1;enPalabra(Math.round(($('#feed')?.scrollTop||0)/($('#feed')?.clientHeight||1)))}}
 activeLayer=top;
}).observe(app,{childList:true,subtree:true});
document.addEventListener('keydown',event=>{
 const tabs=event.target.closest('.ac-modo[role=tablist]');
 if(tabs&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const buttons=[...tabs.querySelectorAll('[role=tab]')],index=buttons.indexOf(event.target);const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();capa.querySelectorAll('.ac-modo [role=tab]')[next]?.focus();}
 const flash=event.target.closest('.cara[role=button]');if(flash&&['Enter',' '].includes(event.key)&&event.target===flash){event.preventDefault();A.girar()}
 if(event.key==='Tab'&&activeLayer){const nodes=[...activeLayer.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href],.da-panel summary,[tabindex="0"]')].filter(n=>!n.closest('[inert]')&&n.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}
});
// No account or tokens from the design are trusted or persisted as a real session.
cargar({});S.cuenta=null;propiasActivas().forEach(p=>{POR[p.id]=p});aplicarTema();
document.querySelectorAll('#barra .ico').forEach(s=>{s.innerHTML=ic(s.dataset.i)});
voces();if(TTS)try{speechSynthesis.onvoiceschanged=voces}catch{}
route();pantallaCarga();
if(navigator.onLine===false)window.dispatchEvent(new Event('offline'));
if(location.pathname.startsWith('/auth/'))capa.innerHTML='';
accounts.initialize().then(result=>{
 if(result==='recovery'){history.replaceState(null,'','/auth/restablecer');resetPassword()}
 else if(location.pathname.startsWith('/auth/')){capa.innerHTML='';abrirEntrar('entrar');if(result==='error')aviso('No se pudo confirmar el acceso. Vuelve a entrar o solicita otro enlace.');}
}).catch(()=>{sessionUser=null;S.cuenta=null;route();aviso('No se ha podido conectar con tu cuenta. Vuelve a intentarlo.');});
