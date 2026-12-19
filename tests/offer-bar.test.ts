import { describe, expect, it } from 'vitest'

import { hidesPromotions } from '@/lib/promo/hidden-routes'
import {
  allOffersUrl,
  currentOffers,
  discountPercent,
  formatTimeLeft,
  offerUrl,
  parseOffers,
  shortName,
  timeLeft,
  type StoreOffer
} from '@/lib/promo/offer-bar'

const END = '2026-12-01T08:00:00.000Z'
const NOW = Date.parse('2026-11-30T21:30:00Z')
const offer = (over: Partial<StoreOffer> = {}): StoreOffer => ({
  id: 'a',
  slug: 'agenda-numerologica-2027',
  name: 'Agenda Numerológica 2027',
  currency: 'MXN',
  price: '890.00',
  regular_price: '999.00',
  sale_ends_at: END,
  ...over
})

describe('barra de ofertas', () => {
  it('solo acepta rebajas reales con hora de fin', () => {
    expect(parseOffers([offer()])).toHaveLength(1)
    expect(
      parseOffers([
        offer({ price: '999.00' }),
        offer({ price: '0' }),
        offer({ sale_ends_at: 'mañana' }),
        { ...offer(), sale_ends_at: null },
        { ...offer(), regular_price: null },
        null
      ])
    ).toEqual([])
    expect(parseOffers(undefined)).toEqual([])
  })

  it('desaparece en el instante en que termina la oferta', () => {
    const end = Date.parse(END)
    expect(currentOffers([offer()], end - 1)?.offers).toHaveLength(1)
    expect(currentOffers([offer()], end)).toBeNull()
    expect(currentOffers([], NOW)).toBeNull()
  })

  it('el reloj vale para todo lo que se ve: no mezcla horas de fin', () => {
    const later = '2026-12-24T08:00:00.000Z'
    const offers = [offer({ id: 'x', sale_ends_at: later }), offer({ id: 'b' }), offer({ id: 'c' })]
    const group = currentOffers(offers, NOW)
    expect(group?.endsAt).toBe(Date.parse(END))
    expect(group?.offers.map(({ id }) => id)).toEqual(['b', 'c'])
    // Al terminar ese grupo queda el otro, con su propia hora.
    expect(currentOffers(offers, Date.parse(END))?.endsAt).toBe(Date.parse(later))
    // En empate, el que termina antes.
    expect(currentOffers(offers.slice(0, 2), NOW)?.endsAt).toBe(Date.parse(END))
  })

  it('gana la oferta que vence primero aunque otra tenga más productos', () => {
    const later = '2027-01-01T06:00:00.000Z'
    const offers = [
      offer({ id: 'p1', sale_ends_at: later }),
      offer({ id: 'p2', sale_ends_at: later }),
      offer({ id: 'p3', sale_ends_at: later }),
      offer({ id: 'agenda' }),
      offer({ id: 'tarjeta' })
    ]
    const group = currentOffers(offers, NOW)
    expect(group?.endsAt).toBe(Date.parse(END))
    expect(group?.offers.map(({ id }) => id)).toEqual(['agenda', 'tarjeta'])
    // La lista que llega de la tienda no se modifica.
    expect(offers).toHaveLength(5)
  })

  it('cuenta regresiva', () => {
    expect(formatTimeLeft(timeLeft(Date.parse(END), NOW))).toBe('10:30:00')
    expect(formatTimeLeft(timeLeft(NOW + 1, NOW))).toBe('00:00:01')
    expect(formatTimeLeft(timeLeft(NOW - 5000, NOW))).toBe('00:00:00')
    expect(formatTimeLeft(timeLeft(NOW + 2 * 86_400_000 + 3_600_000, NOW))).toBe('2 d 01:00:00')
  })

  it('descuento y nombres cortos', () => {
    expect(discountPercent(offer())).toBe(11)
    expect(shortName('Agenda Numerológica 2027')).toBe('Agenda Numerológica 2027')
    expect(
      shortName('MÓDULO 4 – La Tabla del Destino: La Historia de tu Vida está Escrita en tu Nombre. Numerología')
    ).toBe('MÓDULO 4 – La Tabla del Destino')
    expect(shortName('Taller Numerología de las casas y los espacios interiores')).toMatch(/^Taller .*…$/)
  })

  it('cada oferta lleva a su producto, con campaña', () => {
    const url = new URL(offerUrl('numerologia-en-el-amor'))
    expect(url.origin + url.pathname).toBe('https://tienda.numerologia-cotidiana.com/productos/numerologia-en-el-amor')
    expect(url.searchParams.get('utm_medium')).toBe('barra-ofertas')
    expect(url.searchParams.get('utm_content')).toBe('numerologia-en-el-amor')
    expect(new URL(allOffersUrl()).pathname).toBe('/')
  })

  it('no sale en cuenta ni en el panel', () => {
    expect(hidesPromotions('/login/')).toBe(true)
    expect(hidesPromotions('/perfil/banners/')).toBe(true)
    expect(hidesPromotions('/')).toBe(false)
    expect(hidesPromotions(null)).toBe(false)
  })
})
