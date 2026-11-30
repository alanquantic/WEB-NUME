import { STORE_URL, storeProductUrl } from '@/lib/site-config'

// Reglas de la barra de ofertas (reloj + marquesina). Sin red ni DOM: el reloj
// sale de la hora de fin que guarda la tienda, nunca de una fecha escrita aquí.

export type StoreOffer = {
  id: string
  slug: string
  name: string
  currency: string
  price: string
  regular_price: string
  sale_ends_at: string
}

export type OfferGroup = { endsAt: number; offers: StoreOffer[] }

export type TimeLeft = { days: number; hours: number; minutes: number; seconds: number }

export const OFFER_BAR_STORAGE_KEY = 'nume_offer_bar'
export const OFFER_BAR_LIMIT = 8

/** Valida lo que llega de la tienda: solo rebajas reales con hora de fin. */
export function parseOffers(value: unknown): StoreOffer[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is StoreOffer => {
    if (!item || typeof item !== 'object') return false
    const offer = item as Record<string, unknown>
    return (
      ['id', 'slug', 'name', 'currency', 'price', 'regular_price', 'sale_ends_at'].every(
        (key) => typeof offer[key] === 'string' && offer[key] !== ''
      ) &&
      Number(offer.price) > 0 &&
      Number(offer.regular_price) > Number(offer.price) &&
      !Number.isNaN(Date.parse(offer.sale_ends_at as string))
    )
  })
}

/**
 * Ofertas vigentes que terminan a la misma hora: el reloj es uno solo y debe
 * valer para todo lo que se ve. Si hay varias horas gana el grupo más grande;
 * en empate, el que termina antes.
 */
export function currentOffers(offers: readonly StoreOffer[], now: number): OfferGroup | null {
  const groups = new Map<number, StoreOffer[]>()
  for (const offer of offers) {
    const endsAt = Date.parse(offer.sale_ends_at)
    if (endsAt <= now) continue
    groups.set(endsAt, [...(groups.get(endsAt) ?? []), offer])
  }
  let best: OfferGroup | null = null
  for (const [endsAt, group] of groups) {
    const wins =
      !best ||
      group.length > best.offers.length ||
      (group.length === best.offers.length && endsAt < best.endsAt)
    if (wins) best = { endsAt, offers: group }
  }
  return best
}

export function timeLeft(endsAt: number, now: number): TimeLeft {
  const total = Math.max(0, Math.ceil((endsAt - now) / 1000))
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60
  }
}

/** "09:04:07" o, con más de un día, "2 d 09:04:07". */
export function formatTimeLeft({ days, hours, minutes, seconds }: TimeLeft): string {
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
  return days > 0 ? `${days} d ${clock}` : clock
}

export function discountPercent(offer: Pick<StoreOffer, 'price' | 'regular_price'>): number {
  return Math.round((1 - Number(offer.price) / Number(offer.regular_price)) * 100)
}

/** Los cursos traen nombres de 100 letras: se queda la parte antes de los dos puntos. */
export function shortName(name: string, max = 44): string {
  const clean = name.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const head = clean.split(/[:.]\s/)[0]
  if (head.length >= 12 && head.length <= max) return head
  const cut = clean.slice(0, max)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 12)).trimEnd()}…`
}

function withCampaign(href: string, content: string): string {
  const url = new URL(href)
  url.searchParams.set('utm_source', 'numerologia-cotidiana')
  url.searchParams.set('utm_medium', 'barra-ofertas')
  url.searchParams.set('utm_campaign', 'ofertas')
  url.searchParams.set('utm_content', content)
  return url.href
}

export function offerUrl(slug: string): string {
  return withCampaign(storeProductUrl(slug), slug)
}

export function allOffersUrl(): string {
  return withCampaign(STORE_URL, 'todas-las-ofertas')
}
