import {useState} from 'react'
import {Link} from 'react-router-dom'
import {useSv} from './Context'
import {Icono} from './Icono'
import {szApi} from '../../../lib/suizamenteV2'
import './homeNotices.css'
export function HomeBusinessCall({invitation,onDismiss}){
 const {config}=useSv(),[busy,setBusy]=useState(false),[error,setError]=useState('')
 if(!config.negocios?.activo||config.negocios.llamadaInicio?.activo!==true||!invitation?.mostrar)return null
 async function dismiss(){if(busy)return;setBusy(true);setError('');try{const data=await szApi('negocios/llamada-inicio/ocultar',{method:'POST'});onDismiss(data.llamadaNegocio)}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <section className="sv-home-business" aria-labelledby="sv-home-business-title"><div><span className="sv-home-business-icon" aria-hidden="true"><Icono nombre="tuNegocio" size={40}/></span><span><h2 id="sv-home-business-title">¿Tienes un negocio?</h2><p>Ponlo en el mapa de Suizamente, donde juegan hispanohablantes en Suiza.</p></span></div><div className="sv-home-business-actions"><Link to="/suizamente/negocios/info">Agrega tu negocio</Link><button disabled={busy} onClick={dismiss} aria-label={'Ahora no: ocultar durante '+(invitation.ocultarDias||config.negocios.llamadaInicio.ocultarDias)+' días'}>Ahora no</button></div>{error&&<p role="alert">{error}</p>}</section>
}
