import { OfferBarMarquee } from '@/components/promo/offer-bar-marquee'
import { getStoreOffers } from '@/lib/api/store-offers'
import { currentOffers } from '@/lib/promo/offer-bar'

// Se pinta en el servidor para que la página no brinque al cargar.
export async function OfferBar() {
  const offers = await getStoreOffers()
  const renderedAt = Date.now()
  if (!currentOffers(offers, renderedAt)) return null
  return <OfferBarMarquee offers={offers} renderedAt={renderedAt} />
}
