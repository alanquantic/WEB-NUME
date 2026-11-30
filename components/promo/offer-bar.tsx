import { OfferBarMarquee } from '@/components/promo/offer-bar-marquee'
import { getStoreOffers } from '@/lib/api/store-offers'
import { currentOffers } from '@/lib/promo/offer-bar'

// Se pinta en el servidor y sin Suspense: si llegara después del encabezado,
// empujaría la página al cargar. La lista sale de la caché de datos (60 s).
export async function OfferBar() {
  const offers = await getStoreOffers()
  const renderedAt = Date.now()
  if (!currentOffers(offers, renderedAt)) return null
  return <OfferBarMarquee offers={offers} renderedAt={renderedAt} />
}
