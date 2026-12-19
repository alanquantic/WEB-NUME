import { OfferBarMarquee } from '@/components/promo/offer-bar-marquee'
import { getStoreOffers } from '@/lib/api/store-offers'
import { currentOffers } from '@/lib/promo/offer-bar'

// Encendida para la oferta de Navidad 2026. Productos y reloj salen solos de la
// tienda: sin ofertas con hora de fin vigentes, la barra no aparece.
const OFFER_BAR_ENABLED: boolean = true

// Se pinta en el servidor y sin Suspense: si llegara después del encabezado,
// empujaría la página al cargar. La lista sale de la caché de datos (60 s).
export async function OfferBar() {
  if (!OFFER_BAR_ENABLED) return null
  const offers = await getStoreOffers()
  const renderedAt = Date.now()
  if (!currentOffers(offers, renderedAt)) return null
  return <OfferBarMarquee offers={offers} renderedAt={renderedAt} />
}
