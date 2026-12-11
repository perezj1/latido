import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowRight, Check, ChevronDown, Coffee, Copy, HandHeart, Heart, Mail, MapPin, Megaphone, MessageCircle, Search, Share2, Sparkles, Store, Users, X } from 'lucide-react'
import { CHRISTMAS_CANTONS, getChristmasWhatsappUrl, searchChristmasCantons } from '../lib/navidad'
import { openCookieSettings } from '../lib/cookieConsent'
import './Navidad.css'

function Brands({ light = false }) {
  return <div className={`christmas-brands${light ? ' christmas-brands--light' : ''}`}>
    <Link to="/" aria-label="Ir a Latido" className="christmas-latido"><img src="/favicon.svg" width="33" height="33" alt="" />Latido<span>.ch</span></Link>
    <span className="christmas-brand-cross" aria-hidden="true">×</span>
    <span className="christmas-road"><img src="/navidad/road-to-swiss.png" width="36" height="36" alt="" /><span>ROAD TO<br />SWISS</span></span>
  </div>
}

const FAQ = [
  ['¿Tengo que tener una cuenta en Latido?', 'No. Esta iniciativa está abierta a todas las personas hispanohablantes que pasen las fiestas en Suiza. No necesitas registrarte en Latido, ser miembro de una comunidad ni seguir ninguna cuenta en redes sociales.'],
  ['¿Puedo participar aunque no esté completamente solo o sola?', 'Claro. Puedes venir si estás lejos de tu familia, si te apetece conocer gente o si quieres compartir tus fiestas con alguien. También son bienvenidas las parejas y familias que quieran sumar compañía.'],
  ['¿Qué vamos a hacer en los grupos?', 'La idea es conocernos y proponer planes cerca: un café, un paseo, una cena compartida o una quedada en Navidad o Año Nuevo. Los planes y sus posibles gastos se acuerdan entre las personas del grupo; no hay un encuentro confirmado por el hecho de unirte.'],
  ['¿Por qué mi cantón aparece en preparación?', 'Estamos preparando los grupos con Road to Swiss. Cuando el enlace de tu cantón esté disponible, aquí aparecerá el botón para entrar en WhatsApp. Puedes guardar esta página y volver a consultarla.'],
  ['¿Y si vivo cerca de otro cantón?', 'Elige el cantón en el que te resulte más fácil encontrarte con otras personas. No tiene que ser necesariamente el de tu domicilio.'],
]

const PARTNER_WAYS = [
  [Store, 'Ofrece tu local o tus servicios', 'Una mesa para el grupo, un menú de fiestas, un café de bienvenida o un espacio para una quedada. Lo que encaje con tu negocio.'],
  [Megaphone, 'Ayuda a darlo a conocer', 'Comparte la página en tus redes, cuélgala en tu local o cuéntasela a tus clientes. Cuanta más gente se entere, mejor.'],
  [HandHeart, 'Apoya a tu manera', 'Un detalle para un encuentro, una mano para organizar en tu ciudad o una idea que quieras proponer. Cuéntanosla.'],
]

const PARTNER_EMAIL = 'info@latido.ch'
const PARTNER_MAIL_URL = `mailto:${PARTNER_EMAIL}?subject=${encodeURIComponent('Navidad · Quiero colaborar')}&body=${encodeURIComponent('Hola, me gustaría colaborar con «Estas fiestas, nadie solo».\n\nNombre o negocio:\nCantón y localidad:\nCómo me gustaría colaborar:\nTeléfono o email de contacto:\n')}`

export default function Navidad() {
  const [params, setParams] = useSearchParams()
  const selected = CHRISTMAS_CANTONS.find(canton => canton.code === params.get('canton')?.toUpperCase())
  const [query, setQuery] = useState('')
  const [shareMessage, setShareMessage] = useState('')
  const [manualShare, setManualShare] = useState(false)
  const detailRef = useRef(null)
  const cantons = searchChristmasCantons(query)
  const whatsappUrl = selected ? getChristmasWhatsappUrl(selected.code) : null
  const shareUrl = `${window.location.origin}/navidad`

  function selectCanton(code, scroll = false) {
    setParams(current => {
      const next = new URLSearchParams(current)
      if (code) next.set('canton', code)
      else next.delete('canton')
      return next
    }, { replace:true })
    if (scroll) window.requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ block:'center', behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      detailRef.current?.focus({ preventScroll:true })
    })
  }

  async function sharePage() {
    setShareMessage('')
    if (navigator.share) {
      try {
        await navigator.share({ title:'Estas fiestas, nadie solo · Latido × Road to Swiss', text:'¿Pasas las fiestas en Suiza? Encuentra compañía en tu cantón. Sin registro.', url:shareUrl })
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      setShareMessage('Enlace copiado. Compártelo con quien pueda necesitarlo.')
    } catch {
      setManualShare(true)
      setShareMessage('Puedes copiar el enlace que aparece aquí abajo.')
    }
  }

  return <div className="christmas-page">
    <a className="christmas-skip" href="#cantones">Ir al buscador de cantones</a>
    <header className="christmas-header">
      <div className="christmas-container christmas-header-inner">
        <Brands />
        <nav aria-label="Navegación de Navidad">
          <a href="#como-funciona" className="christmas-header-how">Cómo funciona</a>
          <a href="#colaborar" className="christmas-header-how">Colaborar</a>
          <a href="#cantones" className="christmas-button christmas-button--small"><span className="christmas-nav-wide">Encuentra tu cantón</span><span className="christmas-nav-short">Tu cantón</span><ArrowRight size={16} /></a>
        </nav>
      </div>
    </header>

    <main>
      <section className="christmas-hero" aria-labelledby="christmas-title">
        <img className="christmas-hero-photo" src="/navidad/mesa-compartida.webp" alt="Personas compartiendo una cena y una conversación en Navidad" fetchPriority="high" width="1760" height="700" />
        <div className="christmas-hero-shade" />
        <div className="christmas-container christmas-hero-inner">
          <div className="christmas-hero-content">
            <span className="christmas-eyebrow christmas-eyebrow--light"><span className="christmas-spark">✦</span> NAVIDAD Y AÑO NUEVO 2026–2027 · SUIZA</span>
            <h1 id="christmas-title">Estas fiestas,<br /><span>nadie solo.</span><Heart className="christmas-title-heart" aria-hidden="true" /></h1>
            <p className="christmas-hero-lead">Lejos de casa.<br />Cerca de alguien.</p>
            <p className="christmas-hero-copy">Si estas Navidades te quedas en Suiza, hay más personas como tú. Encuentra gente que hable tu idioma, comparte un plan y empieza una nueva tradición.</p>
            <a className="christmas-button christmas-button--cream" href="#cantones">Quiero encontrar compañía <ArrowDown size={18} /></a>
            <p className="christmas-hero-note"><Check size={15} /> Gratis y sin registro en Latido. Solo ganas de compartir.</p>
          </div>
          <div className="christmas-photo-note"><Heart size={18} /><span>Lo mejor de las fiestas<br /><strong>es con quién las compartes.</strong></span></div>
        </div>
        <div className="christmas-hero-bottom" aria-hidden="true">UN CAFÉ. UNA CENA. UNA NUEVA AMISTAD. <span>✦</span> TODO EMPIEZA CON UN HOLA.</div>
      </section>

      <section className="christmas-origin christmas-container" aria-label="Una iniciativa de Road to Swiss">
        <span className="christmas-origin-icon"><Heart size={24} /></span>
        <div><span className="christmas-eyebrow">UNA IDEA QUE NOS ACERCA</span><p>Gracias a <strong>Road to Swiss</strong> por la idea de este proyecto y por contar con nosotros para llevarlo a cabo.</p><span className="christmas-origin-note">Su iniciativa. Nuestro granito de arena. Una comunidad que lo hace posible.</span></div>
      </section>

      <section className="christmas-how christmas-container" id="como-funciona" aria-labelledby="christmas-how-title">
        <div className="christmas-section-heading"><span className="christmas-eyebrow">ASÍ DE SENCILLO</span><h2 id="christmas-how-title">De un «hola» a un «nos vemos».</h2><p>No hace falta conocerse de antes para compartir algo bonito.</p></div>
        <div className="christmas-steps">
          {[
            [MapPin, '01', 'Busca tu cantón', 'Encuentra a personas que también se quedan cerca de ti.'],
            [MessageCircle, '02', 'Entra en el grupo', 'Únete al WhatsApp de tu cantón cuando esté disponible.'],
            [Coffee, '03', 'Comparte un plan', 'Un café, un paseo o una cena. Lo decidís entre todos.'],
          ].map(([Icon, number, title, text]) => <div className="christmas-step" key={number}><div className="christmas-step-top"><span><Icon size={23} /></span><span className="christmas-step-number">{number}</span></div><h3>{title}</h3><p>{text}</p></div>)}
        </div>
      </section>

      <section className="christmas-finder" id="cantones" aria-labelledby="christmas-finder-title">
        <div className="christmas-container">
          <div className="christmas-finder-heading"><div><span className="christmas-eyebrow"><MapPin size={14} /> 26 CANTONES. MUCHAS FORMAS DE ENCONTRARNOS.</span><h2 id="christmas-finder-title">Tu gente puede estar<br /><span>más cerca de lo que crees.</span></h2><p>Busca o elige tu cantón y encuentra tu grupo de WhatsApp.</p></div><span className="christmas-swiss-stamp" aria-hidden="true">✚<small>JUNTOS<br />EN SUIZA</small></span></div>
          <div className="christmas-search-row">
            <div className="christmas-search"><Search size={20} aria-hidden="true" /><label className="sr-only" htmlFor="christmas-search">Buscar cantón o ciudad</label><input id="christmas-search" type="search" placeholder="Cantón o ciudad…" value={query} onChange={event => setQuery(event.target.value)} />{query && <button type="button" onClick={() => setQuery('')} aria-label="Borrar búsqueda"><X size={18} /></button>}</div>
            <div className="christmas-select"><label className="sr-only" htmlFor="christmas-canton">Elige tu cantón</label><select id="christmas-canton" value={selected?.code || ''} onChange={event => selectCanton(event.target.value)}><option value="">Elige tu cantón</option>{CHRISTMAS_CANTONS.map(canton => <option key={canton.code} value={canton.code}>{canton.name} · {canton.code}</option>)}</select><ChevronDown size={18} aria-hidden="true" /></div>
          </div>

          <div ref={detailRef} tabIndex={-1} className="christmas-group-region">
            {selected && <article className="christmas-group" aria-labelledby="christmas-group-title">
              <span className="christmas-group-mark"><MessageCircle size={28} /></span>
              <div className="christmas-group-copy"><span className={`christmas-status${whatsappUrl ? ' christmas-status--ready' : ''}`}>{whatsappUrl ? 'Grupo disponible' : 'En preparación'}</span><h3 id="christmas-group-title">Estas fiestas en {selected.name}</h3><p>{whatsappUrl ? 'Tu próximo «hola» está a un clic. Entra, preséntate y empieza a compartir planes.' : `Estamos preparando el grupo de ${selected.name} con Road to Swiss. Vuelve a esta página para consultar cuándo esté disponible.`}</p><small>Al unirte a un grupo de WhatsApp, tu número será visible para sus participantes.</small></div>
              <div className="christmas-group-action">{whatsappUrl ? <a className="christmas-button christmas-button--whatsapp" href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Entrar en WhatsApp <ArrowRight size={17} /></a> : <><button type="button" className="christmas-button christmas-button--pending" disabled>Grupo en preparación</button><span>El enlace estará disponible aquí.</span></>}</div>
            </article>}
          </div>
          <div className="christmas-results-heading"><span role="status" aria-live="polite">{cantons.length === 26 ? 'Todos los cantones' : `${cantons.length} ${cantons.length === 1 ? 'cantón encontrado' : 'cantones encontrados'}`}</span><span>Elige dónde te gustaría compartir</span></div>
          <div className="christmas-cantons">
            {cantons.map(canton => {
              const ready = Boolean(getChristmasWhatsappUrl(canton.code))
              return <button type="button" className={`christmas-canton${selected?.code === canton.code ? ' christmas-canton--selected' : ''}`} key={canton.code} onClick={() => selectCanton(canton.code, true)} aria-pressed={selected?.code === canton.code} aria-label={`Ver grupo de ${canton.name}`}><span className="christmas-canton-code">{canton.code}</span><span className="christmas-canton-copy"><strong>{canton.name}</strong><span>{canton.local}</span><small className={ready ? 'christmas-canton-ready' : ''}><span />{ready ? 'Grupo disponible' : 'En preparación'}</small></span><ArrowRight size={17} className="christmas-canton-arrow" /></button>
            })}
          </div>
          {cantons.length === 0 && <div className="christmas-empty"><Search size={28} /><h3>No encontramos ese cantón o ciudad.</h3><p>Prueba con otro nombre, sus dos letras o elige un cantón en la lista.</p><button type="button" onClick={() => setQuery('')}>Ver los 26 cantones <ArrowRight size={16} /></button></div>}
          <p className="christmas-finder-note"><Heart size={16} /> No tienes que explicar por qué estás aquí. Con querer compartir, basta.</p>
        </div>
      </section>

      <section className="christmas-welcome christmas-container" aria-labelledby="christmas-welcome-title"><div className="christmas-welcome-heading"><Users size={30} /><h2 id="christmas-welcome-title">Aquí cabe tu forma<br /> de vivir las fiestas.</h2></div><div><p>Quizá este año no puedes volver a tu país. Quizá acabas de llegar, tu familia está lejos o simplemente te apetece conocer gente nueva estas fiestas.</p><p><strong>Sea cual sea tu historia, eres bienvenido.</strong> Empieza con un saludo, escucha con respeto y propón ese plan que te gustaría compartir.</p><span className="christmas-welcome-note">Cada encuentro nace de las personas del grupo. Quedad primero en un lugar público y respetad los límites de cada persona.</span></div></section>

      <section className="christmas-partners christmas-container" id="colaborar" aria-labelledby="christmas-partners-title">
        <div className="christmas-partners-intro">
          <span className="christmas-eyebrow">NEGOCIOS Y COLABORADORES</span>
          <h2 id="christmas-partners-title">¿Tienes un bar, un restaurante<br /> o quieres echar una mano?</h2>
          <p>Los grupos van a buscar sitios donde quedar estas fiestas. Si tienes un local y quieres recibirlos, o simplemente quieres ayudar a que la iniciativa llegue a más gente, <strong>también eres bienvenido.</strong></p>
          <div className="christmas-partners-actions">
            <a className="christmas-button" href={PARTNER_MAIL_URL}><Mail size={18} /> Quiero colaborar</a>
            <span>o escríbenos a <a href={`mailto:${PARTNER_EMAIL}`}>{PARTNER_EMAIL}</a></span>
          </div>
        </div>
        <ul className="christmas-partners-list">
          {PARTNER_WAYS.map(([Icon, title, text]) => <li key={title}><span><Icon size={22} /></span><div><h3>{title}</h3><p>{text}</p></div></li>)}
        </ul>
      </section>

      <section className="christmas-faq christmas-container" aria-labelledby="christmas-faq-title"><div><span className="christmas-eyebrow">POR SI TE LO PREGUNTAS</span><h2 id="christmas-faq-title">Unas respuestas<br /> antes del primer hola.</h2></div><div className="christmas-faq-list">{FAQ.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>

      <section className="christmas-share christmas-container" aria-labelledby="christmas-share-title"><Sparkles size={28} /><span className="christmas-eyebrow">UN ENLACE TAMBIÉN PUEDE ACOMPAÑAR</span><h2 id="christmas-share-title">Quizá alguien que conoces<br />necesita encontrar esta página.</h2><p>Compártela. A veces, un mensaje es el principio de unas fiestas diferentes.</p><button type="button" className="christmas-button" onClick={sharePage}>{shareMessage.startsWith('Enlace copiado') ? <Check size={18} /> : <Share2 size={18} />} Compartir esta iniciativa</button><p className="christmas-share-status" role="status" aria-live="polite">{shareMessage}</p>{manualShare && <label className="christmas-manual-share"><Copy size={17} /><span className="sr-only">Enlace para compartir</span><input readOnly value={shareUrl} onFocus={event => event.target.select()} /></label>}</section>
    </main>

    <footer className="christmas-footer"><div className="christmas-container"><div className="christmas-footer-top"><Brands light /><p>Una iniciativa de Road to Swiss.<br />Hecha con cariño, en Latido.</p><a href="#cantones">Encontrar mi cantón <ArrowRight size={16} /></a></div><div className="christmas-footer-bottom"><span>Navidad y Año Nuevo 2026–2027 · Comunidad hispanohablante en Suiza</span><div><Link to="/privacidad">Privacidad</Link><button type="button" onClick={openCookieSettings}>Configurar cookies</button><Link to="/impressum">Aviso legal</Link></div></div></div></footer>
  </div>
}
