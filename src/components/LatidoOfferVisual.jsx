import { Banknote, Gift, Percent, Repeat2, Sparkles, Store, Tags } from 'lucide-react'
import { offerBenefitLabel, offerComboLabel, offerUsageLabel } from '../lib/latidoCardCore'
import './LatidoOfferVisual.css'
import './LatidoOfferCoupon.css'
import { CARD_MEMBERS_ENABLED } from '../lib/latidoCardLaunch'
import { getSocarratOfferPresentation } from '../lib/socarrat'

const amount = (value) =>
  Number(value) > 0
    ? new Intl.NumberFormat('es-CH', { maximumFractionDigits: 2 }).format(Number(value))
    : '…'

const benefitIcons = {
  percent: Percent,
  fixed: Banknote,
  gift: Gift,
  service: Sparkles,
  two_for_one: Tags
}

export function OfferBenefitIcon({ type, size = 22 }) {
  const Icon = benefitIcons[type] || Store
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />
}

export function OfferBenefitBadge({ offer }) {
  const presentation = getSocarratOfferPresentation(offer)
  const value = amount(offer.benefit_value)
  const combo = offerComboLabel(offer)
  const [number, unit] =
    presentation
      ? [presentation.benefitNumber, presentation.benefitUnit]
      : offer.benefit_type === 'percent'
      ? [`${value} %`, 'dto.']
      : offer.benefit_type === 'fixed'
        ? [value, 'CHF']
        : combo
          ? combo === '2.ª a mitad'
            ? ['−50 %', '2.ª ud.']
            : [combo, 'oferta']
          : offer.benefit_type === 'service'
            ? ['', 'Ventaja']
            : ['', 'Regalo']
  return (
    <span
      className="lc-offer-value"
      role="img"
      aria-label={offerBenefitLabel(offer)}
      data-long={number.length > 6}
      data-custom-unit={Boolean(presentation) || undefined}
      data-benefit={combo ? 'combo' : offer.benefit_type}
    >
      <span className="lc-offer-value-number">
        {number || <OfferBenefitIcon type={offer.benefit_type} />}
      </span>
      <span className="lc-offer-value-unit">{unit}</span>
    </span>
  )
}

export function OfferBrandStripe() {
  return (
    <span className="lc-offer-brand-stripe" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} />
      ))}
    </span>
  )
}

export function OfferUsageChip({ offer, label }) {
  return (
    <span className="lc-offer-usage-chip" aria-label={label || offerUsageLabel(offer)}>
      <Repeat2 size={13} aria-hidden="true" />
      {label || offerUsageLabel(offer, { compact: true })}
    </span>
  )
}

export default function LatidoOfferPreview({ offer, business, example = false }) {
  return (
    <div
      className="lc-offer-preview lc-coupon"
      data-example={example || undefined}
      aria-label={
        example ? 'Ejemplo de descuento, todavía sin publicar' : 'Vista previa del descuento'
      }
    >
      <div className="lc-offer-preview-head">
        <OfferBenefitBadge offer={offer} />
        <div className="lc-offer-preview-info">
          <strong>{offer.title || offerBenefitLabel(offer)}</strong>
          <p>
            {example && <span className="lc-offer-preview-business-icon" aria-hidden="true"><Store size={12} /></span>}
            <span>
              <b>{business?.name || (example ? 'Negocio' : 'Tu negocio')}</b>
              {(business?.city || example) && <> · <span>{business?.city || 'Ciudad'}</span></>}
            </span>
          </p>
        </div>
      </div>
      <div className="lc-offer-preview-footer lc-coupon-footer">
        <OfferUsageChip offer={offer} label={example && offer.usage_period === 'month' && offer.usage_limit === 1 ? '1 vez al mes' : undefined} />
        <span className="lc-offer-preview-action" aria-hidden="true">
          {example ? 'Usar ahora' : CARD_MEMBERS_ENABLED ? 'Activar' : 'Tu oferta'}
        </span>
      </div>
      <OfferBrandStripe />
    </div>
  )
}
