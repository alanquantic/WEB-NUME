import { OFFER_BAR_LIMIT, parseOffers, type StoreOffer } from '@/lib/promo/offer-bar'

const STORE_API_URL = (
  process.env.STORE_API_URL ?? 'https://tienda.numerologia-cotidiana.com'
).replace(/\/$/, '')

/** Los más vendidos del último mes que están en oferta. Sin tienda, sin barra. */
export async function getStoreOffers(): Promise<StoreOffer[]> {
  try {
    const res = await fetch(`${STORE_API_URL}/api/products/best-sellers?limit=${OFFER_BAR_LIMIT}`, {
      next: { revalidate: 60, tags: ['store-offers'] },
      signal: AbortSignal.timeout(1500)
    })
    if (!res.ok) return []
    const json = (await res.json()) as { data?: unknown }
    return parseOffers(json.data)
  } catch {
    return []
  }
}
