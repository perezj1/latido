import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import useCardCatalog from '../hooks/useCardCatalog'
import { businessBenefit } from '../lib/latidoCardExperience'
import { OfferBrandStripe } from './LatidoOfferVisual'
import './LatidoCardBusinessBenefit.css'
import { CARD_MEMBERS_ENABLED } from '../lib/latidoCardLaunch'
import { SOCARRAT_PROVIDER_ID } from '../lib/socarrat'

export default function LatidoCardBusinessBenefit({ providerId, block = false, pill = false }) {
  const showPublishedSocarratOffers = providerId === SOCARRAT_PROVIDER_ID
  const catalog = useCardCatalog(CARD_MEMBERS_ENABLED || showPublishedSocarratOffers)
  const offers = catalog.filter((o) => o.provider_id === providerId)
  if (!offers.length) return null
  const benefit = businessBenefit(offers)
  if (pill)
    return (
      <span className="lc-business-card-pill">
        <img src="/favicon.svg" alt="" width="16" height="16" />
        Latido Club
      </span>
    )
  if (!block)
    return <span className="lc-business-benefit-badge">{benefit.replace('Hasta ', '')} socios</span>
  return (
    <Link
      className="lc-business-benefit-block"
      to={`/card/negocio/${providerId}`}
      aria-label={`Ver ${offers.length} ${offers.length === 1 ? 'oferta' : 'ofertas'} de Latido Club`}
    >
      <span className="lc-business-benefit-logo" aria-hidden="true">
        <img src="/favicon.svg" alt="" width="22" height="22" />
      </span>
      <span className="lc-business-benefit-copy">
        <strong>
          {benefit.startsWith('Hasta ') ? benefit.replace('−', '') : benefit} para socios
        </strong>
        <span>
          Latido Club · {offers.length} {offers.length === 1 ? 'oferta' : 'ofertas'}
        </span>
        {showPublishedSocarratOffers && offers.map(offer => <span key={offer.id}>{offer.title}</span>)}
      </span>
      <ChevronRight size={20} aria-hidden="true" />
      <OfferBrandStripe />
    </Link>
  )
}
