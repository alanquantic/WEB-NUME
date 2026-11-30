'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, type CSSProperties } from 'react'

import { OutboundLink } from '@/components/analytics/outbound-link'
import { formatPrice } from '@/lib/api/promo-products'
import { hidesPromotions } from '@/lib/promo/hidden-routes'
import {
  allOffersUrl,
  currentOffers,
  discountPercent,
  formatTimeLeft,
  OFFER_BAR_STORAGE_KEY,
  offerUrl,
  shortName,
  timeLeft,
  type StoreOffer
} from '@/lib/promo/offer-bar'

// Con pocas ofertas se repiten para que la cinta siempre llene la pantalla.
const MIN_ITEMS = 8
const SECONDS_PER_ITEM = 6

type OfferBarProps = {
  offers: StoreOffer[]
  /** Hora del servidor: el primer pintado coincide con el HTML recibido. */
  renderedAt: number
}

export function OfferBarMarquee({ offers, renderedAt }: OfferBarProps) {
  const pathname = usePathname()
  const [now, setNow] = useState(renderedAt)
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(OFFER_BAR_STORAGE_KEY) === 'closed') setClosed(true)
    } catch {
      // sessionStorage no disponible (modo privado): la barra se queda.
    }
  }, [])

  const group = currentOffers(offers, now)
  const visible = Boolean(group) && !closed && !hidesPromotions(pathname)

  // El aviso flotante lo consulta para no competir con la barra.
  useEffect(() => {
    if (!visible) return
    document.documentElement.dataset.offerBar = 'on'
    return () => {
      delete document.documentElement.dataset.offerBar
    }
  }, [visible])

  if (!group || !visible) return null

  const close = () => {
    setClosed(true)
    try {
      sessionStorage.setItem(OFFER_BAR_STORAGE_KEY, 'closed')
    } catch {
      // Solo se cierra en esta vista.
    }
  }

  const copies = Math.ceil(MIN_ITEMS / group.offers.length)
  const items = Array.from({ length: copies }, () => group.offers).flat()

  return (
    <aside aria-label="Ofertas de la tienda" className="offer-bar bg-[hsl(263_40%_16%)] text-white print:hidden">
      <div className="flex h-11 items-stretch">
        <OfferClock endsAt={group.endsAt} renderedAt={renderedAt} onEnd={() => setNow(Date.now())} />

        <div className="offer-marquee min-w-0 flex-1">
          <div
            className="offer-marquee-track"
            style={{ '--offer-marquee-duration': `${(items.length + 1) * SECONDS_PER_ITEM}s` } as CSSProperties}
          >
            <OfferList items={items} />
            <OfferList items={items} duplicate />
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Cerrar ofertas"
          className="flex w-11 shrink-0 items-center justify-center text-white/70 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        >
          <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </aside>
  )
}

// Aparte para que el segundero no vuelva a pintar la cinta cada segundo.
function OfferClock({
  endsAt,
  renderedAt,
  onEnd
}: {
  endsAt: number
  renderedAt: number
  onEnd: () => void
}) {
  const [now, setNow] = useState(renderedAt)

  useEffect(() => {
    const tick = () => {
      const current = Date.now()
      setNow(current)
      if (current >= endsAt) onEnd()
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAt])

  return (
    <div className="flex shrink-0 items-center gap-2 bg-[hsl(46_64%_52%)] px-3 text-[hsl(263_40%_16%)] sm:gap-2.5 sm:px-5">
      <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="hidden sm:block">
        <circle cx={12} cy={12} r={9} />
        <path d="M12 7v5l3 2" />
      </svg>
      <span className="flex flex-col items-center gap-0.5 leading-none sm:flex-row sm:gap-2.5">
        <span className="text-[0.6rem] font-bold uppercase tracking-wide sm:text-xs">Termina en</span>
        <span role="timer" className="text-sm font-bold tabular-nums leading-none sm:text-base">
          {formatTimeLeft(timeLeft(endsAt, now))}
        </span>
      </span>
    </div>
  )
}

/** La segunda copia solo cierra el ciclo de la cinta: no se lee ni se enfoca. */
function OfferList({ items, duplicate = false }: { items: StoreOffer[]; duplicate?: boolean }) {
  const tabIndex = duplicate ? -1 : undefined
  return (
    <ul className="offer-marquee-list" aria-hidden={duplicate || undefined}>
      {items.map((offer, index) => (
        <li key={`${offer.id}-${index}`}>
          <OutboundLink
            href={offerUrl(offer.slug)}
            tabIndex={tabIndex}
            aria-label={`${offer.name}: ${formatPrice(offer.price, offer.currency)} ${offer.currency}, antes ${formatPrice(offer.regular_price, offer.currency)}`}
            promotionId={offer.slug}
            promotionName={offer.name}
            creativeSlot="barra-ofertas"
            className="group flex h-11 items-center gap-2 whitespace-nowrap px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
          >
            <span className="rounded-full bg-[hsl(295_78%_40%)] px-2 py-0.5 text-xs font-bold">
              −{discountPercent(offer)}%
            </span>
            <span className="font-medium underline-offset-4 group-hover:underline">{shortName(offer.name)}</span>
            <span className="text-white/60 line-through">{formatPrice(offer.regular_price, offer.currency)}</span>
            <span className="font-bold text-[hsl(46_78%_62%)]">
              {formatPrice(offer.price, offer.currency)} {offer.currency}
            </span>
          </OutboundLink>
        </li>
      ))}
      <li>
        <OutboundLink
          href={allOffersUrl()}
          tabIndex={tabIndex}
          promotionId="todas-las-ofertas"
          promotionName="Ver todas las ofertas"
          creativeSlot="barra-ofertas"
          className="flex h-11 items-center whitespace-nowrap px-4 text-sm font-bold text-[hsl(46_78%_62%)] underline underline-offset-4 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        >
          Ver todas las ofertas
        </OutboundLink>
      </li>
    </ul>
  )
}
