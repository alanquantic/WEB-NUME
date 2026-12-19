import { describe, expect, it } from 'vitest'

import { isOnSale, pickToastProduct } from '@/lib/promo/toast-pick'

const p = (id: string, price: string | null, regular_price: string | null = null) => ({ id, price, regular_price })
const agenda = p('agenda', '777.00', '999.00')
const tarjeta = p('tarjeta', '957.00', '1179.00')
const reporte = p('reporte', '209.00')
const oraculo = p('oraculo', '1899.00')

describe('aviso flotante: qué producto sale', () => {
  it('reconoce lo que está en oferta', () => {
    expect(isOnSale(agenda)).toBe(true)
    expect(isOnSale(reporte)).toBe(false)
    expect(isOnSale(p('x', '999.00', '999.00'))).toBe(false)
    expect(isOnSale(p('y', null, '999.00'))).toBe(false)
  })

  it('el primer aviso de la sesión es de algo en oferta', () => {
    for (const r of [0, 0.3, 0.6, 0.99]) {
      const pick = pickToastProduct([reporte, oraculo, agenda, tarjeta], null, true, () => r)
      expect(['agenda', 'tarjeta']).toContain(pick?.id)
    }
    // Sin nada en oferta, cualquiera.
    expect(pickToastProduct([reporte, oraculo], null, true, () => 0)?.id).toBe('reporte')
  })

  it('después: no repite el anterior y la oferta pesa el doble', () => {
    const pool = [reporte, oraculo, agenda]
    const counts: Record<string, number> = {}
    for (let i = 0; i < 100; i++) {
      const pick = pickToastProduct(pool, 'oraculo', false, () => i / 100)
      counts[pick!.id] = (counts[pick!.id] ?? 0) + 1
    }
    expect(counts.oraculo).toBeUndefined()
    expect(counts.agenda).toBeGreaterThan(counts.reporte)
    // Con un solo producto se repite.
    expect(pickToastProduct([reporte], 'reporte', false, () => 0.5)?.id).toBe('reporte')
    expect(pickToastProduct([], null, true)).toBeNull()
  })
})
