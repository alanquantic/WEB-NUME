// Qué producto sale en el aviso flotante "Laura te recomienda". Sin DOM: la
// sesión y el azar llegan como parámetros para poder probarlo.

type Pickable = { id: string; price: string | null; regular_price: string | null }

export const TOAST_SESSION_KEY = 'nume_promo_opened'

/** En oferta = la tienda cobra hoy menos que el precio regular. */
export function isOnSale(product: Pick<Pickable, 'price' | 'regular_price'>): boolean {
  if (product.price == null || product.regular_price == null) return false
  return Number(product.regular_price) > Number(product.price)
}

/**
 * Nunca repite el anterior. El primer aviso de la sesión es de algo en oferta
 * (si hay) y, después, lo que está en oferta sale el doble de veces que el resto.
 */
export function pickToastProduct<T extends Pickable>(
  products: readonly T[],
  lastId: string | null,
  firstOfSession: boolean,
  random: () => number = Math.random
): T | null {
  if (products.length === 0) return null
  const pool = products.length > 1 ? products.filter((product) => product.id !== lastId) : [...products]
  const onSale = pool.filter(isOnSale)
  const choices = firstOfSession && onSale.length > 0 ? onSale : pool.flatMap((p) => (isOnSale(p) ? [p, p] : [p]))
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))]
}
