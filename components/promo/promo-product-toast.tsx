'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { formatPrice, promoProductTypeLabel, type PromoProduct } from '@/lib/api/promo-products'
import { apiRoute } from '@/lib/api/route-url'
import { hidesPromotions } from '@/lib/promo/hidden-routes'
import { pickToastProduct, TOAST_SESSION_KEY } from '@/lib/promo/toast-pick'
import { safeHref } from '@/lib/safe-url'
import { cn } from '@/lib/utils'

type ToastProduct = Pick<
  PromoProduct,
  | 'id'
  | 'name'
  | 'image_url'
  | 'price'
  | 'regular_price'
  | 'currency'
  | 'product_url'
  | 'product_type'
>

// Tiempos en ms. El primer aviso sale poco después de entrar; los siguientes,
// a intervalos aleatorios para que no se sienta mecánico.
const FIRST_DELAY: [number, number] = [12_000, 25_000]
const NEXT_DELAY: [number, number] = [45_000, 90_000]
const VISIBLE_FOR = 9_000
// Con la barra de ofertas arriba, el aviso baja el ritmo y en celular no sale.
const OFFER_BAR_SLOWDOWN = 2
// Si la persona cierra varios avisos en la misma sesión, dejamos de mostrarlos.
const MAX_DISMISSALS = 3
const DISMISS_KEY = 'nume_promo_dismissals'

function randomBetween([min, max]: [number, number]) {
  return min + Math.random() * (max - min)
}

function offerBarIsOn(): boolean {
  return document.documentElement.dataset.offerBar === 'on'
}

function isSmallScreen(): boolean {
  return window.matchMedia('(max-width: 639px)').matches
}

function readDismissals(): number {
  try {
    return Number(sessionStorage.getItem(DISMISS_KEY) ?? '0') || 0
  } catch {
    return 0
  }
}

function readSessionFlag(): boolean {
  try {
    return sessionStorage.getItem(TOAST_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function writeSessionFlag() {
  try {
    sessionStorage.setItem(TOAST_SESSION_KEY, '1')
  } catch {
    // Sin sessionStorage, cada página abre con algo en oferta.
  }
}

function writeDismissals(value: number) {
  try {
    sessionStorage.setItem(DISMISS_KEY, String(value))
  } catch {
    // sessionStorage no disponible (modo privado); solo afecta esta pestaña.
  }
}

export function PromoProductToast() {
  const pathname = usePathname()
  const hidden = hidesPromotions(pathname)

  const [products, setProducts] = useState<ToastProduct[]>([])
  const [current, setCurrent] = useState<ToastProduct | null>(null)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const lastIdRef = useRef<string | null>(null)
  const scheduleRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (hidden) return
    let cancelled = false
    fetch(apiRoute('/api/promo-products'))
      .then((res) => (res.ok ? res.json() : { data: [] }))
      .then((json: { data?: ToastProduct[] }) => {
        if (cancelled) return
        setProducts((json.data ?? []).filter((product) => safeHref(product.product_url)))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [hidden])

  const schedule = useCallback(
    (range: [number, number]) => {
      if (scheduleRef.current) clearTimeout(scheduleRef.current)
      if (products.length === 0 || readDismissals() >= MAX_DISMISSALS) return
      const barOn = offerBarIsOn()
      if (barOn && isSmallScreen()) return
      scheduleRef.current = setTimeout(() => {
        const next = pickToastProduct(products, lastIdRef.current, !readSessionFlag())
        if (!next) return
        writeSessionFlag()
        lastIdRef.current = next.id
        setCurrent(next)
        setVisible(true)
      }, randomBetween(range) * (barOn ? OFFER_BAR_SLOWDOWN : 1))
    },
    [products]
  )

  const close = useCallback(
    (byUser: boolean) => {
      if (hideRef.current) clearTimeout(hideRef.current)
      setVisible(false)
      if (byUser) writeDismissals(readDismissals() + 1)
      schedule(NEXT_DELAY)
    },
    [schedule]
  )

  useEffect(() => {
    if (hidden) {
      setVisible(false)
      return
    }
    schedule(FIRST_DELAY)
    return () => {
      if (scheduleRef.current) clearTimeout(scheduleRef.current)
    }
  }, [hidden, schedule])

  // Se oculta sola tras unos segundos; mientras el cursor esté encima, espera.
  useEffect(() => {
    if (!visible || hovered) return
    hideRef.current = setTimeout(() => close(false), VISIBLE_FOR)
    return () => {
      if (hideRef.current) clearTimeout(hideRef.current)
    }
  }, [visible, hovered, close])

  if (hidden || !current) return null

  const href = safeHref(current.product_url)
  const price = formatPrice(current.price, current.currency)
  const regularPrice = formatPrice(current.regular_price, current.currency)
  const typeLabel = promoProductTypeLabel(current)

  return (
    <div
      role="complementary"
      aria-label={typeLabel ? `Producto recomendado: ${typeLabel}` : 'Producto recomendado'}
      aria-hidden={!visible}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        'fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-[360px] transition-all duration-500 ease-out motion-reduce:transition-none sm:bottom-6 sm:right-6',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
      )}
    >
      <div className="relative">
        <a
          href={href ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={visible ? 0 : -1}
          onClick={() => close(false)}
          className="flex items-center gap-3 rounded-[1.75rem] border border-[hsl(var(--border))] bg-white p-3 text-[hsl(263_35%_18%)] shadow-panel transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mini-laura.png"
            alt="Laura"
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[hsl(263_67%_35%)]">
              Laura te recomienda
            </p>
            {typeLabel ? (
              <span className="mt-1 inline-flex rounded-full bg-[hsl(270_100%_96%)] px-2 py-0.5 text-[11px] font-semibold leading-4 text-[hsl(263_67%_35%)]">
                {typeLabel}
              </span>
            ) : null}
            <p className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug">
              {current.name}
            </p>
            {price ? (
              <p className="mt-1 text-sm font-bold text-[hsl(263_67%_35%)]">
                {price}
                {regularPrice ? (
                  <span className="ml-2 text-xs font-medium text-[hsl(263_35%_18%/0.5)] line-through">
                    {regularPrice}
                  </span>
                ) : null}
              </p>
            ) : null}
          </div>
          {current.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={current.image_url}
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 shrink-0 rounded-2xl object-cover"
            />
          ) : null}
        </a>
        <button
          type="button"
          onClick={() => close(true)}
          tabIndex={visible ? 0 : -1}
          aria-label="Cerrar recomendación"
          className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-[hsl(var(--border))] bg-white text-[hsl(263_35%_18%/0.7)] shadow-panel transition hover:bg-[hsl(270_100%_96%)] hover:text-[hsl(263_67%_35%)]"
        >
          <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
