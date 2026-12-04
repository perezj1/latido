import {useSv} from './Context'
import {useData} from './useData'
import {Button,Card} from './Shared'
import {Icono} from './Icono'
import './permanentChallenges.css'

export function PermanentChallenges(){
 const {user,config}=useSv(),enabled=config.retosPermanentes?.activo===true
 const {data,error,reload}=useData('misiones/retos',{enabled:enabled&&!!user,refreshMs:15000})
 if(!enabled)return null
 return <section className="sv-permanent-challenges" aria-labelledby="sv-permanent-title">
  <h2 id="sv-permanent-title">Retos para compartir y jugar</h2>
  <p className="sv-muted">Sin prisa: no caducan. Cada premio se cobra una sola vez.</p>
  {!user?<Card><p>Entra con tu cuenta para guardar tus retos.</p><Button to="/suizamente/entrar">Entrar</Button></Card>:<>
   {!data&&!error&&<div className="sv-skeleton short" role="status" aria-label="Cargando tus retos"/>}
   {error&&<Card><p role="alert">{error}</p><Button tone="quiet" onClick={reload}>Reintentar</Button></Card>}
   {data?.retos.map(reto=>{
    const path=reto.accion?.ruta,safePath=typeof path==='string'&&(path==='/suizamente'||path.startsWith('/suizamente/'))?path:'/suizamente'
    return <Card key={reto.id} className={'sv-permanent-challenge'+(reto.cobrada?' complete':'')}>
     <div className="sv-permanent-heading"><span className="sv-permanent-icon"><Icono nombre={reto.icono} size={30}/></span><h3>{reto.titulo}</h3></div>
     <p>{reto.descripcion}</p>
     <div className="sv-mission-progress"><div className="sv-xp-bar" role="progressbar" aria-label={reto.titulo} aria-valuemin={0} aria-valuemax={reto.meta} aria-valuenow={reto.avance}><i style={{width:100*reto.avance/reto.meta+'%'}}/></div><b>{reto.avance}/{reto.meta}</b></div>
     <div className="sv-permanent-footer"><span className="sv-permanent-rewards"><span><Icono nombre="moneda" size={18}/>{reto.premio.monedas} monedas</span>{reto.premio.sobres>0&&<span><Icono nombre="sobre" size={18}/>{reto.premio.sobres} {reto.premio.sobres===1?'sobre':'sobres'}</span>}</span>
      {reto.cobrada?<span className="sv-permanent-paid"><Icono nombre="check" size={18}/> Premio recibido</span>:<Button tone="quiet" to={safePath}>{reto.accion?.texto||'Jugar'}</Button>}
     </div>
    </Card>
   })}
  </>}
 </section>
}
