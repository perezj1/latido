import {Component} from 'react'
import {Link,useLocation} from 'react-router-dom'

export class AppRecovery extends Component{
 state={failed:false,error:null,resetKey:this.props.resetKey}
 static getDerivedStateFromError(error){return {failed:true,error}}
 static getDerivedStateFromProps(props,state){return props.resetKey!==state.resetKey?{failed:false,error:null,resetKey:props.resetKey}:null}
 componentDidCatch(error){if(window.suizamenteRecovery?.chunkError(error))window.suizamenteRecovery.recover()}
 render(){
  if(!this.state.failed)return this.props.children
  const retry=()=>{if(this.props.local&&!window.suizamenteRecovery?.chunkError(this.state.error))this.setState({failed:false,error:null});else location.reload()}
  return <section className="standalone-loading standalone-recovery" role="alert"><h1>No se pudo abrir esta pantalla</h1><p>Vuelve a intentarlo. Tu progreso está guardado.</p><button type="button" onClick={retry}>Reintentar</button>{this.props.local?<Link to="/suizamente">Volver al inicio</Link>:<a href="/suizamente">Volver al inicio</a>}</section>
 }
}

// Keep authentication, game state and navigation alive after a screen failure.
// Moving to another route clears only the failed screen, without a full reload.
export function ScreenRecovery({children}){
 const {pathname,search}=useLocation()
 return <AppRecovery resetKey={pathname+search} local>{children}</AppRecovery>
}
