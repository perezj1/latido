import {esCH} from './lema.js';
import {adaptLevel} from './rewards.js';
export const notificationIcon=word=>word&&esCH(word)?'/marca/icon-ch-192.png':'/marca/icon-192.png';
const validTime = (value, fallback) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback;
const minutes = time => Number(time.slice(0,2))*60 + Number(time.slice(3));
export const formatTime = m => [Math.floor(m/60),m%60].map(x=>String(x).padStart(2,'0')).join(':');

export function notificationSettings(input) {
  const a = input || {};
  const desde = validTime(a.desde,'09:00'), hasta = validTime(a.hasta,'21:00');
  return {
    on:a.on !== false, hora:validTime(a.hora,'19:00'),
    dias:Array.isArray(a.dias) ? [...new Set(a.dias.filter(n=>Number.isInteger(n)&&n>=0&&n<7))] : [0,1,2,3,4,5,6],
    npal:a.npal !== false, pal:Number.isFinite(+a.pal) && a.pal!=null ? Math.min(5,Math.max(1,Math.round(+a.pal))) : 3,
    desde, hasta:hasta<desde ? desde : hasta,
    que:['mix','nuevas','repaso'].includes(a.que)?a.que:'mix'
  };
}

export function migrateNotifications(state) {
  for (const profile of [state?.perfil,state?._onboarding?.d]) {
    if (profile) profile.aviso = notificationSettings(profile.aviso);
  }
  return state;
}

export function notificationTimes(settings) {
  const {npal,pal,desde,hasta}=notificationSettings(settings);
  if (!npal) return [];
  if (pal===1) return [desde];
  const start=minutes(desde), end=minutes(hasta);
  return Array.from({length:pal},(_,i)=>{
    const slot=start+(end-start)*i/(pal-1);
    return formatTime(Math.max(start,Math.min(end,Math.round(slot/5)*5)));
  });
}

export function chooseNotification(words,state,previousId,random=Math.random,recentTopics=[]) {
  const {perfil={},w={}}=state;
  const topics=state.seguir ?? perfil.temas;
  const eligible=words.filter(p=>perfil.suizo!=='no'||p.cat!=='suizo');
  const target=adaptLevel(perfil.nivel,state.g,[...new Set(eligible.map(p=>p.niv))]);
  const level=eligible.filter(p=>p.niv===target);
  const bank=level.length?level:eligible;
  const followed=bank.filter(p=>!topics?.length||topics.includes(p.cat)||topics.includes(p.grammar)||topics.includes(p.niv)||((p.swiss||p.alt?.startsWith('DE:'))&&topics.includes('helvetismos')));
  const pool=followed.length?followed:bank;
  const kind=perfil.aviso?.que;
  const matches=pool.filter(p=>kind==='nuevas'?!w[p.id]?.v:kind==='repaso'?w[p.id]?.ko>0:true);
  const candidates=matches.length?matches:pool;
  const choices=candidates.length>1?candidates.filter(p=>p.id!==previousId):candidates;
  const allTopics=[...new Set(choices.map(p=>p.cat))];
  const fresh=allTopics.filter(topic=>!recentTopics.includes(topic));
  const topicsLeft=fresh.length?fresh:allTopics;
  const topic=topicsLeft[Math.floor(random()*topicsLeft.length)];
  const group=choices.filter(p=>p.cat===topic);
  return group[Math.floor(random()*group.length)];
}
