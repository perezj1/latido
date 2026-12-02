import { PUNTO_HISPANO_PROVIDER_ID, PUNTO_HISPANO_NAME, PUNTO_HISPANO_LOGO } from './puntoHispano.js'
import { PUNTO_HISPANO_SERVICES } from './puntoHispanoServices.js'

export const DEFAULT_PARTNER_ANALYTICS_ID = `business:${PUNTO_HISPANO_PROVIDER_ID}`

export const PARTNER_ANALYTICS_PARTNERS = [
  {
    id:DEFAULT_PARTNER_ANALYTICS_ID,
    name:PUNTO_HISPANO_NAME,
    logo:PUNTO_HISPANO_LOGO,
    campaign:'punto-hispano-latido',
    legacyPartnerIds:[],
    color:'#2563EB',
    tint:'#EFF6FF',
    services:Object.fromEntries(PUNTO_HISPANO_SERVICES.map(category => [category.id, category.label])),
  },
  {
    id:'suiza-en-espanol',
    name:'Suiza en Español',
    logo:'/partners/suiza-en-espanol/logo-see.webp',
    campaign:'servicios-latido',
    legacyPartnerIds:['latido'],
    color:'#2563EB',
    tint:'#EFF6FF',
    services:{
      seguros:'Seguro de salud',
      'tercer-pilar':'Tercer pilar',
      curso:'Curso para llegar',
    },
  },
  {
    id:'virtus360',
    name:'Virtus 360 GmbH',
    logo:'/partners/virtus360/logo.svg',
    campaign:'virtus360-latido',
    legacyPartnerIds:[],
    color:'#E64661',
    tint:'#FFF1F4',
    services:{
      gestoria:'Gestoria',
      finanzas:'Finanzas',
      seguros:'Seguros',
    },
  },
  {
    id:'bellini',
    name:'Bellini',
    logo:'/partners/bellini/logo-wide.svg',
    campaign:'bellini-latido',
    legacyPartnerIds:[],
    color:'#2563EB',
    tint:'#EFF6FF',
    services:{
      empleo:'Empleo',
      construccion:'Construcción',
      asesoramiento:'Asesoramiento',
    },
  },
  {
    id:'gilda',
    name:'Gilda by de Matos',
    logo:'/partners/gilda/logo.png',
    campaign:'gilda-latido',
    legacyPartnerIds:[],
    color:'#B45309',
    tint:'#FEF3C7',
    services:{
      tapas:'Tapas',
      winebar:'Winebar',
      lunch:'Lunch',
    },
  },
  {
    id:'syna',
    name:'Syna',
    logo:'/partners/syna/logo.svg',
    campaign:'syna-latido',
    legacyPartnerIds:[],
    color:'#174A96',
    tint:'#EFF6FF',
    services:{
      trabajo:'Trabajo',
      derechos:'Derechos laborales',
      sindicato:'Sindicato',
    },
  },
  {
    id:'mira',
    name:'mira',
    logo:'/partners/mira/mira-removebg-preview.png',
    campaign:'mira-latido',
    legacyPartnerIds:[],
    color:'#BE3455',
    tint:'#FFF1F4',
    services:{
      informacion:'Información',
      asesoramiento:'Asesoramiento',
      intercambio:'Intercambio',
    },
  },
]

export function resolvePartnerAnalyticsId(metadata = {}) {
  const explicitId = String(metadata.partner_id || metadata.partnerId || '').trim()
  if (PARTNER_ANALYTICS_PARTNERS.some(partner => partner.id === explicitId)) return explicitId

  const campaign = String(metadata.campaign || '').trim()
  const legacyPartnerId = String(metadata.partner || '').trim()
  const legacyMatch = PARTNER_ANALYTICS_PARTNERS.find(partner =>
    partner.campaign === campaign
    || partner.legacyPartnerIds.includes(legacyPartnerId)
  )

  return legacyMatch?.id || ''
}

export function isPartnerOutboundAnalyticsEvent(event, metadata = {}) {
  if (event?.event_type === 'partner_outbound_click') return true
  if (!['partner_promo_open', 'partner_service_click', 'partner_page_redirect'].includes(event?.event_type)) return false

  try {
    const destination = new URL(String(metadata.destination || ''), 'https://latido.ch')
    return ['suizaespanol.com', 'puntohispano.ch'].includes(destination.hostname)
  } catch {
    return false
  }
}

export function getPartnerPlacementMeta(placement = '') {
  const value = String(placement || '').trim()

  if (value.startsWith('public_landing')) {
    return { id:'landing', label:'Landing pública', channel:'Landing' }
  }
  if (value.startsWith('app_home')) {
    return { id:'app_home', label:'Inicio de la app', channel:'App' }
  }
  if (value.startsWith('global_search')) {
    return { id:'search', label:'Búsqueda global', channel:'App' }
  }
  if (value.startsWith('guides')) {
    return { id:'guides', label:'Guías', channel:'App' }
  }
  if (value === 'direct') {
    return { id:'direct', label:'Acceso directo', channel:'App' }
  }

  return {
    id:value || 'unknown',
    label:value ? value.replaceAll('_', ' ') : 'Sin ubicación',
    channel:'App',
  }
}
