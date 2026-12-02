export const SOCARRAT_PROVIDER_ID = '90bde6e9-a63b-4303-9c9b-07bd5df4d0eb'
export const SOCARRAT_PAELLA_OFFER_ID = 'acc4d99e-1eee-4a67-a6bb-f2b2f839bc01'
export const SOCARRAT_CROQUETAS_OFFER_ID = '51714dc8-c23e-4a9a-a093-e3f98f4ae218'

const ASSETS = 'https://zmievixfjefjppofebbh.supabase.co/storage/v1/object/public/publication-images/businesses/socarrat-geneve'

export const SOCARRAT_GALLERY = [
  'croquetas-jamon.png',
  'paella-01.png',
  'paella-02.png',
  'croquetas-gambas.png',
  'catering-paellas.png',
].map((file, index) => ({ file, url: `${ASSETS}/${file}`, sort_order: index + 1 }))

export const SOCARRAT_BUSINESS = {
  id: SOCARRAT_PROVIDER_ID,
  user_id: null,
  name: 'Socarrat Gastronòmic Genève',
  // The existing restaurant category includes catering, take-away and delivery.
  category: 'restaurante',
  city: 'Ginebra',
  canton: 'GE',
  address: null,
  phone: '+41 76 513 49 83',
  whatsapp: '+41 76 513 49 83',
  email: 'socarratgastronomic@gmail.com',
  website: 'https://socarratgeneve.sumupstore.com',
  photo_url: `${ASSETS}/logo-original.png`,
  partner_logo_url: `${ASSETS}/logo-original.png`,
  partner_card_title: 'La auténtica gastronomía española, en tu casa.',
  partner_card_description: 'Paellas tradicionales y creativas, tapas gourmet y catering en Ginebra. Comida para llevar, entrega a domicilio y servicios para eventos privados y de empresa.',
  description: 'La gastronomía española, en tu casa.\n\nNuestro concepto\n\nSocarrat Gastronòmic Genève es una propuesta de gastronomía española de alta calidad en Ginebra, especializada en paellas tradicionales y creativas, tapas gourmet y servicios de catering para eventos privados y profesionales.\n\nOfrecemos comida para llevar (take-away), entrega a domicilio en Ginebra y catering para celebraciones privadas y eventos de empresa, para que descubras una experiencia gastronómica española auténtica y refinada.',
  services: [
    'Comida española', 'Catering', 'Comida a domicilio',
    'Paellas valencianas tradicionales y creativas',
    'Tapas gourmet españolas',
    'Comida para llevar (take-away)',
    'Entrega a domicilio en Ginebra',
    'Catering para eventos privados',
    'Catering para eventos de empresa',
  ],
  verified: false,
  featured: false,
  promotion_plan: 'free',
}

export const SOCARRAT_OFFERS = [
  {
    id: SOCARRAT_PAELLA_OFFER_ID,
    title: '¡Una ración extra de paella GRATIS!',
    description: 'Disfruta de una auténtica paella valenciana en Ginebra con esta oferta exclusiva de Socarrat Gastronòmic para la comunidad de Latido.ch.\n\nPor cada paella para 4 personas que compres, recibirás una ración extra de paella completamente gratis. Una oportunidad perfecta para compartir el auténtico sabor de España con familiares y amigos.\n\nBeneficio: una ración extra de paella gratis por cada paella para 4 personas.\n\nCondiciones:\n• Compra de una paella para 4 personas.\n• Una ración extra de paella gratuita por cada paella para 4 personas.\n• Oferta exclusiva para la comunidad de Latido.ch.\n• Consultar disponibilidad con el establecimiento.',
    benefit_type: 'gift',
    benefit_value: null,
    minimum_spend: 0,
    requires_claim: false,
    stock_total: null,
    usage_period: 'unlimited',
    usage_limit: 1,
    activation_mode: 'manual',
    ends_at: 'infinity',
    presentation: {
      subtitle: 'Por cada paella para 4 personas, una ración extra gratis.',
      benefitNumber: '+1',
      benefitUnit: 'ración GRATIS',
      benefitLabel: 'Una ración extra gratis por cada paella para 4 personas',
      minimumLabel: 'Con cada paella para 4 personas',
      image: `${ASSETS}/paella-01.png`,
      imageAlt: 'Paella de Socarrat Gastronòmic Genève',
      imageCaption: 'Socarrat Gastronòmic Genève',
      imageWidth: 417,
      imageHeight: 556,
    },
  },
  {
    id: SOCARRAT_CROQUETAS_OFFER_ID,
    title: '¡4 croquetas de ibérico de bellota GRATIS!',
    description: '¿Todavía no conoces Socarrat Gastronòmic Genève?\n\nRealiza tu primer pedido y disfruta de cuatro deliciosas croquetas de ibérico de bellota completamente gratis, gracias a esta promoción exclusiva para la comunidad de Latido.ch.\n\nDescubre el auténtico sabor de la gastronomía española en Ginebra con un regalo de bienvenida.\n\nBeneficio: 4 croquetas GRATIS. Regalo de bienvenida.\n\nCondiciones:\n• Válido con el primer pedido.\n• Incluye cuatro croquetas de ibérico de bellota gratuitas.\n• Oferta exclusiva para la comunidad de Latido.ch.',
    benefit_type: 'gift',
    benefit_value: null,
    minimum_spend: 0,
    requires_claim: false,
    stock_total: null,
    usage_period: 'lifetime',
    usage_limit: 1,
    activation_mode: 'manual',
    ends_at: 'infinity',
    presentation: {
      subtitle: 'Un delicioso regalo con tu primer pedido.',
      benefitNumber: '4',
      benefitUnit: 'croquetas GRATIS',
      benefitLabel: '4 croquetas GRATIS',
      minimumLabel: 'Válido con el primer pedido',
      image: `${ASSETS}/croquetas-jamon.png`,
      imageAlt: 'Croquetas con jamón de Socarrat Gastronòmic Genève',
      imageCaption: 'Socarrat Gastronòmic Genève',
      imageWidth: 555,
      imageHeight: 554,
    },
  },
]

// Scoped to the published records; other businesses and offers retain their presentation.
export function getSocarratOfferPresentation(offer = {}) {
  if (offer.provider_id !== SOCARRAT_PROVIDER_ID) return null
  const original = SOCARRAT_OFFERS.find(item => item.id === offer.id && item.title === offer.title)
  return original?.presentation || null
}
