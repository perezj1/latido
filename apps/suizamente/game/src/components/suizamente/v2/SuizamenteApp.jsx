import {smallExperienceNotice,savedExperienceNotices,saveExperienceNotices} from '../../../lib/suizamenteExperience'
import {IconScope,IconText} from './Icono'
import {lazy,Suspense,useContext,useCallback,useEffect,useRef,useState} from 'react'
import {Link,Navigate,Route,Routes,useLocation,useParams} from 'react-router-dom'
import {useAuth} from '../../../hooks/useAuth'
import {useEntry} from '../../../../entry'
import {useGameNavigation} from '../../../../navigation'
import {szApi,szSettings,SV_STATE,SV_AVATARS} from '../../../lib/suizamenteV2'
import {supabase} from '../../../lib/supabase'
import {normalizeSzSettings} from '../../../lib/suizamenteSettings'
import {warmInvitations} from '../../../lib/suizamenteInvitations'
import {SuizamenteContext} from './Context'
import {Brand,Button,Logo,Navigation} from './Shared'
import {HowTo,Login,Menu,ProfileForm,Settings,Welcome} from './Account'
import './suizamente.css'
import './community.css'
import './world.css'
import './finish.css'
import './production.css'
import './play.css'
import './compact.css'
import './screenChrome.css'
import {Feedback,InstallMetadata} from './Finish'
import {Missions,LapComplete} from './Duration'
import {InstallBanner} from './InstallBanner'
import {MomentProvider,momentSeen,rememberMoment} from './Moment'
import {queueMomentReads,flushMomentReads} from './momentReads'
import {MomentArrival} from './MomentArrival'
import {PushPrompt} from './PushPrompt'
import {isAbsenceNotice} from './moments'
import {LoadingScreen} from '../../../../Loading'
import {beginScreenLoading} from '../../../../loadingActivity'
import {ScreenRecovery} from '../../../../Recovery'
import {backgroundMusicFor,feedback} from '../../../lib/suizamenteFeedback'
import {loadScreen,warmNavigationCode,warmNavigationData,warmLink} from './preload'

// Only load a screen when its route is opened. Navigation remains mounted.
const screen=(group,name)=>lazy(()=>loadScreen(group).then(module=>({default:module[name]})))
const Onboarding=screen('Onboarding','Onboarding')
const NewGame=screen('Lobby','NewGame')
const NewGamePage=screen('ModePage','NewGamePage')
const Home=screen('Home','Home')
const Game=screen('Game','Game')
const Profile=screen('Economy','Profile')
const Achievements=screen('Economy','Achievements')
const Shop=screen('Economy','Shop')
const MapPage=screen('MapPage3D','MapPage')
const MapLevels=screen('MapPage3D','MapLevels')
const Album=screen('Rewards','Album')
const Chest=screen('Rewards','Chest')
const Pack=screen('Rewards','Pack')
const Raid=screen('Raid','Raid')
const DayQuestion=screen('Community','DayQuestion')
const Friends=screen('Community','Friends')
const FriendInvitation=screen('Community','FriendInvitation')
const Notebook=screen('Community','Notebook')
const OtherProfile=screen('Community','OtherProfile')
const Proposals=screen('Community','Proposals')
const Ranking=screen('Community','Ranking')
const AdminPanel=screen('Admin','AdminPanel')
const Businesses=lazy(()=>import('./Negocios').then(m=>({default:m.Businesses})))
const VictoryAttack=screen('VictoryAttack','VictoryAttack')
const improvementScreen=(group,name)=>lazy(()=>import('./mejorasPreload').then(m=>m.loadImprovement(group)).then(m=>({default:m[name]})))
const Wortli=improvementScreen('MejorasWortli','Wortli')
const SoloMode=lazy(()=>import('./SoloModes').then(m=>({default:m.SoloMode})))
const SoloModeLink=lazy(()=>import('./SoloModes').then(m=>({default:m.SoloModeLink})))
function ChallengeLink(){const {codigo}=useParams(),{config}=useContext(SuizamenteContext);return codigo?.startsWith('m-')?<SoloModeLink/>:config.mejoras?.espejo?.activo?<MirrorLink/>:<Navigate to="/suizamente" replace/>}
const Minute=improvementScreen('MejorasMinuto','Minute'),Mirror=improvementScreen('MejorasEspejo','Mirror'),MirrorLink=improvementScreen('MejorasEspejo','MirrorLink'),Mystery=improvementScreen('MejorasMisterio','Mystery')
const Decorate=improvementScreen('MejorasDecorar','Decorate'),Decorations=improvementScreen('MejorasDecorar','Decorations'),FriendSwitzerland=improvementScreen('MejorasDecorar','FriendSwitzerland'),DecorationArrival=improvementScreen('MejorasDecorar','DecorationArrival'),IdeaNotices=improvementScreen('MejorasAvisos','IdeaNotices')

function Opening({onDone,reduced}){
  useEffect(()=>{feedback('sintonia',{esperar:3000,key:'apertura',scope:'session'})},[])
  useEffect(()=>{
    const timer=setTimeout(onDone,reduced?700:3000)
    const skip=()=>onDone()
    window.addEventListener('keydown',skip)
    return()=>{clearTimeout(timer);window.removeEventListener('keydown',skip)}
  },[onDone,reduced])
  return <button className={'sv-opening'+(reduced?' reduced':'')} onClick={onDone} aria-label="Saltar apertura"><Logo size={145}/><Brand/><p>Un juego de <b>latido.ch</b></p><div className="sv-brand-dots">{['#24E2C9','#03AA98','#F9A719','#FA2F35','#4A76EF','#24BFE2'].map(c=><i key={c} style={{background:c}}/>)}</div></button>
}
function Invitation(){
  const {pathname}=useLocation()
  return <NewGame invitation={pathname.split('/').pop()}/>
}
function ProfileGate({children,player,ready}){
  const {pathname,search}=useLocation()
  if(!ready)return <Loading/>
  if(!player){
    if(pathname!=='/suizamente'&&pathname!=='/suizamente/')sessionStorage.setItem('suizamente:despues-perfil',pathname+search)
    return <ProfileForm/>
  }
  if(player.renombrar&&pathname!=='/suizamente/perfil/editar')return <Navigate to="/suizamente/perfil/editar" replace/>
  return children
}
function Loading(){return <LoadingScreen/>}
function mergeAvatars(old,photos){return Object.entries(photos).every(([id,url])=>old[id]===url)?old:{...old,...photos}}
function HomeEntry({children}){const {search}=useLocation(),id=new URLSearchParams(search).get('p');return id?<Navigate to={'/suizamente/pregunta/'+encodeURIComponent(id)} replace/>:children}
export default function SuizamenteApp(){
  const {authUser:user,loading:authLoading,signOut,avatarUrl,profileName,profileMetaLoaded}=useAuth(),location=useLocation(),{account}=useEntry(),{resetting}=useGameNavigation()
  const entered=!!user&&account===user.id
  const playing=/^\/suizamente\/(partida|asalto|ataque|pregunta|pregunta-del-dia)(\/|$)/.test(location.pathname)
  const rewardScreen=/^\/suizamente\/(sobre|cofre)(\/|$)/.test(location.pathname)
  const [config,setConfig]=useState(null),[player,setPlayer]=useState(null),[ready,setReady]=useState(false),[error,setError]=useState('')
  const [configError,setConfigError]=useState('')
  const [startupPending,setStartupPending]=useState(false)
  const [settings,setSettings]=useState(szSettings),[retry,setRetry]=useState(0)
  const latestSettings=useRef(settings)
  latestSettings.current=settings
  const [opening,setOpening]=useState(()=>!sessionStorage.getItem('suizamente:apertura'))
  const [notices,setNotices]=useState([]),[smallNotices,setSmallNotices]=useState([]),summaryOwner=useRef(user?.id)
  summaryOwner.current=user?.id
  const pushSmallNotices=useCallback((items,actor=summaryOwner.current)=>{const owner=summaryOwner.current;if(actor!==owner)return;const all=savedExperienceNotices(owner),next=[...all,...items.filter(n=>!all.some(p=>p.id===n.id))];saveExperienceNotices(owner,next);setSmallNotices(next)},[])
  const clearSmallNotices=useCallback(ids=>{const owner=summaryOwner.current,next=savedExperienceNotices(owner).filter(n=>!ids.includes(n.id));saveExperienceNotices(owner,next);setSmallNotices(next)},[])
  const [arrival,setArrival]=useState(null)
  const arrivalSettled=useCallback(owner=>setArrival({owner,key:location.key}),[location.key])
  const [avatars,setAvatars]=useState({})
  useEffect(()=>{const update=e=>{if(e.detail.userId===user?.id)setAvatars(old=>mergeAvatars(old,e.detail.photos))};window.addEventListener(SV_AVATARS,update);return()=>window.removeEventListener(SV_AVATARS,update)},[user?.id])
  const [map,setMap]=useState(null)
  const [capabilities,setCapabilities]=useState(null)
  const [questionVisible,setQuestionVisible]=useState(false)
  const [audioQuestionVisible,setAudioQuestionVisible]=useState(false)
  const [systemReduced,setSystemReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [waiting,setWaiting]=useState(0)
  useEffect(()=>{
    if(!entered||!player||!ready||startupPending){setWaiting(0);return}
    if(playing)return
    let alive=true
    const refresh=()=>{if(!document.hidden)szApi('partidas').then(d=>{if(alive)setWaiting(d.partidas.filter(m=>m.estado==='jugando'&&m.teToca&&m.rival).length)}).catch(()=>{})}
    refresh();const timer=setInterval(refresh,15000);window.addEventListener('focus',refresh)
    return()=>{alive=false;clearInterval(timer);window.removeEventListener('focus',refresh)}
  },[entered,ready,player?.jugador_id,playing,startupPending])
  useEffect(()=>{if(entered&&ready&&!startupPending&&player?.ajustes?.onboarding)return warmNavigationCode()},[entered,ready,player?.jugador_id,player?.ajustes?.onboarding,startupPending])
  useEffect(()=>{
    if(!entered||!ready||!config||startupPending||!player?.ajustes?.onboarding)return
    let cancelled=false,dispose
    // Prepared invitations are writes. Finish them before warming reads so their
    // normal cache invalidation cannot discard the just-loaded shop and album.
    const prepared=user&&/^\/suizamente\/?(?:$|nueva$|amigos$)/.test(window.location.pathname)?warmInvitations(user.id,config.partida.invitacionDias):Promise.resolve()
    prepared.then(()=>{if(!cancelled)dispose=warmNavigationData(player.jugador_id,window.location.pathname)})
    return()=>{cancelled=true;dispose?.()}
  },[entered,ready,player?.jugador_id,player?.ajustes?.onboarding,config?.partida?.invitacionDias,startupPending])
  useEffect(()=>{
    if(!entered||!ready||!user||!config||startupPending||!player?.ajustes?.onboarding||!/^\/suizamente\/?(?:$|nueva$|amigos$)/.test(location.pathname))return
    const warm=()=>{if(!document.hidden)warmInvitations(user.id,config.partida.invitacionDias)}
    warm();window.addEventListener('focus',warm);window.addEventListener('online',warm)
    return()=>{window.removeEventListener('focus',warm);window.removeEventListener('online',warm)}
  },[entered,ready,user?.id,!!config,player?.ajustes?.onboarding,location.pathname,startupPending])
  useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setSystemReduced(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[])
  const configRevision=useRef(-1)
  const refreshConfig=useCallback(async()=>{const d=await szApi('config',{fresh:true});configRevision.current=d.version??0;setConfig(d)},[])
  const seen=useRef(new Set())
  const currentPlayer=useRef(null),lastPlayerSnapshot=useRef(null)
  const presentSmall=useCallback((owner,items)=>{if(owner!==summaryOwner.current)return;const fresh=items.filter(n=>smallExperienceNotice(n)&&!momentSeen(owner,'experiencia:'+n.id));if(!fresh.length)return;fresh.forEach(n=>rememberMoment(owner,'experiencia:'+n.id));pushSmallNotices(fresh,owner);queueMomentReads(owner,fresh,[]);flushMomentReads(owner)},[pushSmallNotices])
  const finishOpening=useCallback(()=>{sessionStorage.setItem('suizamente:apertura','1');setOpening(false)},[])
  useEffect(()=>{if(entered&&ready&&player&&opening)finishOpening()},[entered,ready,!!player,opening,finishOpening])
  const savePlayer=useCallback(data=>{
    if(data.novedades)lastPlayerSnapshot.current=data
    if(data.avatares)setAvatars(old=>mergeAvatars(old,data.avatares))
    const old=currentPlayer.current,next=data.jugador
    if(old&&next&&old.jugador_id===next.jugador_id&&Date.parse(old.actualizado_en)>Date.parse(next.actualizado_en))return
    currentPlayer.current=next
    const nextPlayer=next?{...next,marco:data.marco??next.marco}:next
    setPlayer(old=>JSON.stringify(old)===JSON.stringify(nextPlayer)?old:nextPlayer)
    if(data.mapa)setMap(old=>JSON.stringify(old)===JSON.stringify(data.mapa)?old:data.mapa)
    if(!next)setMap(null)
    if(data.jugador?.ajustes){
      setSettings(old=>{const next=normalizeSzSettings(data.jugador.ajustes,old);return JSON.stringify(old)===JSON.stringify(next)?old:next})
      if(data.jugador.ajustes.onboarding)localStorage.setItem('suizamente:onboarding',data.jugador.ajustes.onboarding)
    }
  },[])
  useEffect(()=>{
    const update=e=>{
      const data=e.detail
      if(!user||data.jugador.jugador_id!==user.id)return
      savePlayer(data)
      if(configRevision.current>=0&&data.configVersion!==undefined&&data.configVersion!==configRevision.current)refreshConfig().catch(()=>{})
      const fresh=(data.novedades||[]).filter(n=>!isAbsenceNotice(n)&&!seen.current.has(data.jugador.jugador_id+':'+n.id))
      if(fresh.length){
        fresh.forEach(n=>seen.current.add(data.jugador.jugador_id+':'+n.id))
        if(config?.experiencia?.finales){presentSmall(data.jugador.jugador_id,fresh);setNotices(old=>[...old,...fresh.filter(n=>!smallExperienceNotice(n))])}else setNotices(old=>[...old,...fresh])
        szApi('novedades/leer',{method:'POST',body:{ids:fresh.map(n=>n.id)}}).catch(()=>{})
      }
    }
    window.addEventListener(SV_STATE,update)
    return()=>window.removeEventListener(SV_STATE,update)
  },[user?.id,savePlayer,refreshConfig,config?.experiencia?.finales,ready,presentSmall])
  useEffect(()=>{const snapshot=lastPlayerSnapshot.current;if(ready&&player&&config?.experiencia?.finales&&snapshot?.jugador?.jugador_id===player.jugador_id)presentSmall(player.jugador_id,snapshot.novedades||[])},[ready,player?.jugador_id,config?.experiencia?.finales,presentSmall])
  useEffect(()=>{if(!config?.experiencia?.finales)return;const small=notices.filter(smallExperienceNotice);if(!small.length)return;pushSmallNotices(small);setNotices(old=>old.filter(n=>!smallExperienceNotice(n)))},[config?.experiencia?.finales,notices,pushSmallNotices])
  useEffect(()=>{
    if(!notices.length)return
    const timer=setTimeout(()=>setNotices(old=>old.slice(1)),['nivel','logro','sello','mision'].includes(notices[0].tipo)?3000:10000)
    return()=>clearTimeout(timer)
  },[notices[0]?.id])
  useEffect(()=>{
    let active=true
    setConfigError('')
    szApi('config').then(data=>{if(active){configRevision.current=data.version??0;setConfig(data)}}).catch(e=>{if(active)setConfigError(e.message)})
    return()=>{active=false}
  },[retry])
  useEffect(()=>{
    if(!error&&!configError)return
    const recover=()=>setRetry(n=>n+1)
    window.addEventListener('online',recover)
    return()=>window.removeEventListener('online',recover)
  },[error,configError])
  useEffect(()=>{let active=true;setCapabilities(null);if(!entered||!ready||startupPending)return;szApi('capacidades',{priority:'low'}).then(d=>{if(active)setCapabilities(d)}).catch(()=>{if(active)setCapabilities({admin:false})});return()=>{active=false}},[user?.id,entered,ready,retry,startupPending])
  useEffect(()=>{
    if(authLoading)return
    let active=true,releaseStartup=()=>{}
    setReady(false);setPlayer(null);setError('');setStartupPending(false)
    currentPlayer.current=null;setMap(null);setNotices([]);setSmallNotices(savedExperienceNotices(user?.id));setAvatars({})
    if(!entered){setReady(true);return}
    ;(async()=>{
      if(user&&localStorage.getItem('suizamente:invitado-con-datos')){
        try{
          await szApi('jugador/vincular',{method:'POST'})
          localStorage.removeItem('suizamente:invitado-con-datos')
          localStorage.removeItem('suizamente:jugador')
        }catch(e){if(e.status!==401)throw e}
      }
      const home=/^\/suizamente\/?$/.test(location.pathname)
      if(active)setStartupPending(home)
      const data=await szApi('entrada')
      if(!active)return
      savePlayer(data);setReady(true)
      if(home&&data.jugador){
        const release=beginScreenLoading()
        releaseStartup=release
        try{const refreshed=await szApi('arranque',{priority:'low'});if(active)savePlayer(refreshed)}
        catch(e){if(active&&[401,403].includes(e.status))setError(e.message)}
        finally{release()}
      }
      if(active)setStartupPending(false)
    })().catch(e=>{if(active)setError(e.message)})
    return()=>{active=false;releaseStartup()}
  },[user?.id,entered,authLoading,retry,savePlayer])
  useEffect(()=>{
    if(!ready||!player)return
    const refresh=()=>{if(document.visibilityState==='visible')szApi('jugador').catch(()=>{})}
    const timer=setInterval(refresh,30000)
    window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh)
    return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}
  },[ready,player?.jugador_id])
  useEffect(()=>{
    localStorage.setItem('suizamente:ajustes',JSON.stringify(settings))
    function apply(){
      document.documentElement.dataset.suizamenteTheme='clara'
      document.documentElement.dataset.suizamenteReduced=settings.menosAnimaciones?'true':'false'
    }
    apply()
    return()=>{delete document.documentElement.dataset.suizamenteTheme;delete document.documentElement.dataset.suizamenteReduced}
  },[settings])
  useEffect(()=>{
    const up=()=>{if(!ready||!config)setRetry(n=>n+1)}
    window.addEventListener('online',up)
    return()=>window.removeEventListener('online',up)
  },[ready,!!config])
  useEffect(()=>{
    document.title='Suizamente · Un juego de Latido'
    window.scrollTo(0,0)
    if(ready&&config){const heading=document.querySelector('.sv-root h1');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true})}
  },[location.pathname,ready,!!config])
  async function updateSettings(value){
    const {data:{session}}=await supabase.auth.getSession(),owner=user?.id||null,target=currentPlayer.current
    // A browser permission can finish after leaving Home or changing account.
    // Never save through an old callback with another account's profile fields.
    if((session?.user?.id||null)!==owner||target&&target.jugador_id!==owner)return
    value=normalizeSzSettings(typeof value==='function'?value(latestSettings.current):value,latestSettings.current)
    latestSettings.current=value
    setSettings(value)
    if(target){
      const data=await szApi('jugador',{method:'PUT',body:{...target,ajustes:value}})
      savePlayer(data)
    }
  }
  const gate=element=><ProfileGate player={player} ready={ready}>{element}</ProfileGate>
  const improvement=(key,element)=>config?.mejoras?.[key]?.activo===true?gate(element):<Navigate to="/suizamente" replace/>
  const reduced=!!settings.menosAnimaciones||systemReduced
  const bypassOnboarding=/^\/suizamente\/(amigo|invitar|pregunta|pregunta-del-dia|partida|asalto|ataque|entrar|bienvenida)(\/|$)/.test(location.pathname)||config?.mejoras?.espejo?.activo&&/^\/suizamente\/reto\//.test(location.pathname)||new URLSearchParams(location.search).has('p')
  const onboarding=entered&&(location.pathname==='/suizamente/primera-vez'||!bypassOnboarding&&ready&&(player?!player.ajustes?.onboarding:!localStorage.getItem('suizamente:bienvenida-pendiente')))
  const soloScreen=(config?.modos?.verdaderoFalso?.activo&&/^\/suizamente\/verdadero(?:\/|$)/.test(location.pathname))||(config?.modos?.masOMenos?.activo&&/^\/suizamente\/masmenos(?:\/|$)/.test(location.pathname))
  const modePageScreen=config?.modos?.nuevaPartida?.activo&&/^\/suizamente\/nueva\/?$/.test(location.pathname)
  const wordScreen=modePageScreen||soloScreen||config?.mejoras?.wortli?.activo&&location.pathname==='/suizamente/wortli'
  const admin=location.pathname.startsWith('/suizamente/admin'),showNavigation=!wordScreen&&!resetting&&!onboarding&&entered&&!!player&&ready&&!questionVisible&&!playing&&!rewardScreen
  const activeTab=['mapa','album','tienda','amigos'].find(tab=>location.pathname.startsWith('/suizamente/'+tab))||'inicio'
  const homePushReady=entered&&ready&&!onboarding&&!opening&&arrival?.owner===user?.id&&arrival?.key===location.key&&/^\/suizamente\/?$/.test(location.pathname)&&!location.search
  return <SuizamenteContext.Provider value={{player,map,config,user,startupPending,smallNotices,clearSmallNotices,pushSmallNotices,avatarUrl,avatars,latidoName:profileName,capabilities,refreshConfig,settings,reduced,savePlayer,updateSettings,signOut,setQuestionVisible,setAudioQuestionVisible}}><MomentProvider reduced={reduced} owner={player?.jugador_id}><MomentArrival enabled={!startupPending&&!resetting&&!onboarding&&entered&&ready&&!!config&&!opening} onSettled={arrivalSettled}/>{homePushReady&&<PushPrompt key={user.id} enabled/>}<div className={'sv-root'+(admin?' sv-admin-root':'')+(showNavigation?' sv-has-nav':'')} onPointerDownCapture={warmLink} onFocusCapture={warmLink}>
    <Feedback music={ready&&!!config&&!authLoading&&backgroundMusicFor({pathname:location.pathname,onboarding,opening:opening&&onboarding,question:audioQuestionVisible})}/><InstallMetadata/>
    <InstallBanner hidden={wordScreen||onboarding||playing||rewardScreen||questionVisible&&/^\/suizamente\/(minuto|espejo)\//.test(location.pathname)||location.pathname==='/suizamente/perfil/nuevo'}/>
    {authLoading||resetting?<Loading/>:onboarding&&config?<Suspense fallback={<Loading/>}><Onboarding/></Suspense>:!entered?<Login/>:error||configError?<section className="sv-screen"><div className="sv-welcome"><Logo size={90}/><h1>No se pudo abrir Suizamente</h1><p role="alert">{error||configError}</p><Button onClick={()=>setRetry(n=>n+1)}>Reintentar</Button></div></section>:!config||!ready||!player&&!profileMetaLoaded?<Loading/>:
    <ScreenRecovery><Suspense fallback={<Loading/>}><Routes>
      <Route path="admin/*" element={<IconScope enabled={false}><AdminPanel/></IconScope>}/>
      <Route path="negocios/*" element={config.negocios?.activo===true?gate(<Businesses/>):<Navigate to="/suizamente" replace/>}/>
      <Route path="primera-vez" element={<Onboarding/>}/>
      <Route path="bienvenida" element={<Welcome/>}/>
      <Route path="como-se-juega" element={<HowTo/>}/>
      <Route path="entrar" element={<Login/>}/>
      <Route path="perfil/nuevo" element={<ProfileForm/>}/>
      <Route path="perfil/editar" element={gate(<ProfileForm editing/>)}/>
      <Route path="perfil" element={gate(<Profile/>)}/>
      <Route path="logros" element={gate(<Achievements/>)}/>
      <Route path="tienda" element={gate(<Shop/>)}/>
      <Route path="mapa" element={gate(<MapPage/>)}/>
      <Route path="mapa/niveles/:canton" element={gate(<MapLevels/>)}/>
      <Route path="mapa/vuelta" element={gate(<LapComplete/>)}/>
      <Route path="misiones" element={gate(<Missions/>)}/>
      <Route path="album" element={gate(<Album/>)}/>
      <Route path="cofre/:id" element={gate(<Chest/>)}/>
      <Route path="sobre/:id" element={gate(<Pack/>)}/>
      <Route path="asalto/:id" element={gate(<Raid/>)}/>
      <Route path="ataque/:id" element={gate(<VictoryAttack/>)}/>
      <Route path="amigos" element={gate(<Friends/>)}/>
      <Route path="amigo/:codigo" element={gate(<FriendInvitation/>)}/>
      <Route path="ranking" element={gate(<Ranking/>)}/>
      <Route path="jugador/:id" element={gate(<OtherProfile key={location.pathname}/>)}/>
      <Route path="pregunta-del-dia" element={<DayQuestion key={location.pathname}/>}/>
      <Route path="pregunta/:id" element={<DayQuestion shared key={location.pathname}/>}/>
      <Route path="libreta" element={gate(<Notebook/>)}/>
      <Route path="crea-preguntas" element={gate(<Proposals/>)}/>
      <Route path="proponer" element={gate(<Proposals form/>)}/>
      <Route path="menu" element={gate(<Menu/>)}/>
      <Route path="ajustes" element={gate(<Settings/>)}/>
      <Route path="nueva" element={gate(<NewGamePage/>)}/>
      <Route path="nueva/ruleta" element={gate(<NewGame/>)}/>
      <Route path="invitar/:codigo" element={gate(<Invitation/>)}/>
      <Route path="partida/:id" element={gate(<Game key={location.pathname}/>)}/>
      <Route path="minuto" element={improvement('minuto',<Minute/>)}/>
      <Route path="minuto/:id" element={improvement('minuto',<Minute/>)}/>
      <Route path="espejo" element={improvement('espejo',<Mirror/>)}/>
      <Route path="espejo/:id" element={improvement('espejo',<Mirror/>)}/>
      <Route path="reto/:codigo" element={gate(<ChallengeLink/>)}/>
      <Route path="verdadero/:id?" element={config.modos?.verdaderoFalso?.activo?gate(<SoloMode key="verdadero" mode="verdadero"/>):<Navigate to="/suizamente" replace/>}/>
      <Route path="masmenos/:id?" element={config.modos?.masOMenos?.activo?gate(<SoloMode key="masmenos" mode="masmenos"/>):<Navigate to="/suizamente" replace/>}/>
      <Route path="wortli" element={improvement('wortli',<Wortli/>)}/>
      <Route path="misterio" element={improvement('misterio',<Mystery/>)}/>
      <Route path="mapa/decorar" element={improvement('decorar',<Decorate/>)}/>
      <Route path="decoraciones" element={improvement('decorar',<Decorations/>)}/>
      <Route path="mapa/amigo/:id" element={improvement('decorar',<FriendSwitzerland key={location.pathname}/>)}/>
      <Route path="avisos" element={improvement('unToque',<IdeaNotices/>)}/>
      <Route path="/" element={<HomeEntry>{gate(<Home/>)}</HomeEntry>}/>
      <Route path="*" element={<Navigate to="/suizamente" replace/>}/>
    </Routes></Suspense></ScreenRecovery>}
    {showNavigation&&<Navigation active={activeTab} waiting={waiting}/>}
    {config?.mejoras?.decorar?.activo&&entered&&ready&&player&&!onboarding&&!questionVisible&&<Suspense fallback={null}><DecorationArrival/></Suspense>}
    {opening&&onboarding&&config&&<Opening onDone={finishOpening} reduced={reduced}/>}
    {!!notices.length&&<div className={'sv-notice'+(notices[0].datos.href?' has-link':'')} role="status" aria-live="polite"><IconText>{notices[0].datos.texto}</IconText>{notices[0].datos.href&&<><Link to={notices[0].datos.href} onClick={()=>setNotices(old=>old.slice(1))}>{notices[0].tipo==='asalto'?'Ver mapa':'Ver'}</Link><button aria-label="Cerrar aviso" onClick={()=>setNotices(old=>old.slice(1))}>×</button></>}</div>}
  </div></MomentProvider></SuizamenteContext.Provider>
}
