import {Link} from 'react-router-dom'
import {Icono} from './Icono'
import './homeNotices.css'
export function PendingChest({chests=[],back}){
 if(!chests.length)return null
 const first=chests[0],title=chests.length===1?'Cofre sin abrir':chests.length+' cofres sin abrir',origin=first.origen||first.titulo
 return <Link className="sv-pending-chest" to={'/suizamente/cofre/'+first.id+'?volver='+encodeURIComponent(back)} aria-label={title+': '+origin+'. Abrir'}><span className="sv-pending-chest-icon" aria-hidden="true"><Icono nombre="cofre" size={36}/><i/></span><span className="sv-pending-chest-copy"><b>{title}</b><small>{origin}</small></span><span className="sv-pending-chest-open" aria-hidden="true">Abrir</span></Link>
}
