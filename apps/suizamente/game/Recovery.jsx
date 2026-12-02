import {Component} from 'react'

export class AppRecovery extends Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(error){if(window.suizamenteRecovery?.chunkError(error))window.suizamenteRecovery.recover()}
 render(){
  if(!this.state.failed)return this.props.children
  return <section className="standalone-loading standalone-recovery" role="alert"><h1>No se pudo abrir esta pantalla</h1><p>Vuelve a intentarlo. Tu progreso está guardado.</p><button type="button" onClick={()=>location.reload()}>Reintentar</button><a href="/suizamente">Volver al inicio</a></section>
 }
}
