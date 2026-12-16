// Seis grupos regionales para los 26 cantones; cada invitación se configura una sola vez.
export const CHRISTMAS_WHATSAPP_LINKS = {
  'zurich-este': 'https://chat.whatsapp.com/JB6Yn6HoloG0lE5xBFTECW?s=cl&p=i&iam=2',
  tesino: 'https://chat.whatsapp.com/JvnYw6JJQYgJNKuBuB7Qwh?s=cl&p=i&iam=2',
  ginebra: 'https://chat.whatsapp.com/I2Vdv3hbXG1Dx3nlzM6ezv?s=cl&p=i&iam=2',
  'vaud-valais': 'https://chat.whatsapp.com/KuNKev4jZcaIW8hHseabp1?s=cl&p=i&iam=2',
  'berna-basilea': 'https://chat.whatsapp.com/Di2H2uYYKku2MnGgPTJbl4?s=cl&p=i&iam=2',
  'lucerna-centro': 'https://chat.whatsapp.com/CmE8Drx4iMKEufOy7TrGjm?s=cl&p=i&iam=2',
}

export const CHRISTMAS_GROUPS = [
  { id:'zurich-este', code:'ZH', name:'Zúrich y este', cantons:['ZH', 'AG', 'AI', 'AR', 'GL', 'GR', 'SG', 'SH', 'TG'] },
  { id:'tesino', code:'TI', name:'Tesino', cantons:['TI'] },
  { id:'ginebra', code:'GE', name:'Ginebra', cantons:['GE'] },
  { id:'vaud-valais', code:'VD', name:'Vaud y Valais', cantons:['VD', 'VS', 'FR', 'NE'] },
  { id:'berna-basilea', code:'BE', name:'Berna y Basilea', cantons:['BE', 'BL', 'BS', 'JU', 'SO'] },
  { id:'lucerna-centro', code:'LU', name:'Lucerna y centro', cantons:['LU', 'NW', 'OW', 'SZ', 'UR', 'ZG'] },
]

export const CHRISTMAS_CANTONS = [
  { code:'AG', name:'Argovia', local:'Aargau', places:'Aarau Baden Wettingen' },
  { code:'AI', name:'Appenzell Rodas Interiores', local:'Appenzell Innerrhoden', places:'Appenzell Gonten' },
  { code:'AR', name:'Appenzell Rodas Exteriores', local:'Appenzell Ausserrhoden', places:'Herisau Teufen' },
  { code:'BS', name:'Basilea Ciudad', local:'Basel-Stadt', places:'Basel Bâle Riehen' },
  { code:'BL', name:'Basilea Campiña', local:'Basel-Landschaft', places:'Liestal Allschwil Muttenz Basel-Land' },
  { code:'BE', name:'Berna', local:'Bern', places:'Berne Biel Bienne Thun Interlaken' },
  { code:'FR', name:'Friburgo', local:'Fribourg', places:'Freiburg Bulle Murten' },
  { code:'GE', name:'Ginebra', local:'Genève', places:'Geneva Genf Carouge Vernier' },
  { code:'GL', name:'Glaris', local:'Glarus', places:'Näfels Netstal' },
  { code:'GR', name:'Grisones', local:'Graubünden', places:'Grigioni Grisons Chur Coira Davos St. Moritz' },
  { code:'JU', name:'Jura', local:'Jura', places:'Delémont Porrentruy' },
  { code:'LU', name:'Lucerna', local:'Luzern', places:'Lucerne Emmen Kriens Sursee' },
  { code:'NE', name:'Neuchâtel', local:'Neuchâtel', places:'Neuenburg Neuchatel La Chaux-de-Fonds' },
  { code:'NW', name:'Nidwalden', local:'Nidwalden', places:'Stans Hergiswil' },
  { code:'OW', name:'Obwalden', local:'Obwalden', places:'Sarnen Engelberg' },
  { code:'SG', name:'San Galo', local:'St. Gallen', places:'Sankt Gallen Saint-Gall Rapperswil Wil' },
  { code:'SH', name:'Schaffhausen', local:'Schaffhausen', places:'Escafusa Schaffhouse Neuhausen' },
  { code:'SZ', name:'Schwyz', local:'Schwyz', places:'Schwytz Einsiedeln Küssnacht' },
  { code:'SO', name:'Soleura', local:'Solothurn', places:'Soleure Olten Grenchen' },
  { code:'TG', name:'Turgovia', local:'Thurgau', places:'Frauenfeld Kreuzlingen Arbon' },
  { code:'TI', name:'Tesino', local:'Ticino', places:'Tessin Lugano Bellinzona Locarno' },
  { code:'UR', name:'Uri', local:'Uri', places:'Altdorf Andermatt' },
  { code:'VS', name:'Valais', local:'Wallis', places:'Vallese Sion Sierre Brig Visp Martigny' },
  { code:'VD', name:'Vaud', local:'Vaud', places:'Waadt Lausana Lausanne Montreux Nyon Vevey' },
  { code:'ZG', name:'Zug', local:'Zug', places:'Zoug Baar Cham' },
  { code:'ZH', name:'Zúrich', local:'Zürich', places:'Zurich Zuerich Winterthur Uster Dietikon' },
]

export function normalizeCantonSearch(value = '') {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

export function searchChristmasCantons(query = '') {
  const terms = normalizeCantonSearch(query).split(/\s+/).filter(Boolean)
  return CHRISTMAS_CANTONS.filter(canton => {
    const haystack = normalizeCantonSearch(`${canton.code} ${canton.name} ${canton.local} ${canton.places}`)
    return terms.every(term => haystack.includes(term))
  })
}

export function getChristmasGroup(value = '') {
  return CHRISTMAS_GROUPS.find(group => group.id === value.toLowerCase() || group.cantons.includes(value.toUpperCase())) || null
}

export function searchChristmasGroups(query = '') {
  const terms = normalizeCantonSearch(query).split(/\s+/).filter(Boolean)
  return CHRISTMAS_GROUPS.filter(group => {
    const cantons = CHRISTMAS_CANTONS.filter(canton => group.cantons.includes(canton.code))
    const haystack = normalizeCantonSearch(`${group.name} ${cantons.map(c => `${c.code} ${c.name} ${c.local} ${c.places}`).join(' ')}`)
    return terms.every(term => haystack.includes(term))
  })
}

export function getChristmasWhatsappUrl(code) {
  const group = getChristmasGroup(code)
  const value = CHRISTMAS_WHATSAPP_LINKS[group?.id]?.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.hostname !== 'chat.whatsapp.com'
      || url.username || url.password || url.port
      || !/^\/[A-Za-z0-9_-]{10,}\/?$/.test(url.pathname)) return null
    return url.href
  } catch {
    return null
  }
}
