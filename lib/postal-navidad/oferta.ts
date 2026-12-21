// Precio de la Agenda 2027 para la postal de Navidad. Nunca se escribe a mano:
// se lee de la tienda al armar la página (cada minuto como máximo) y la postal
// lo muestra solo mientras la oferta siga vigente en el reloj de quien la abre.

const STORE_API_URL = (
  process.env.STORE_API_URL ?? 'https://tienda.numerologia-cotidiana.com'
).replace(/\/$/, '')

/** Agenda Numerológica 2027 en la tienda. */
export const AGENDA_2027_PRODUCT_ID = '1be11ac4-a5ef-4f05-88de-c13fafd99a91'

export type OfertaAgenda = {
  /** Precio de oferta, en pesos, con dos decimales ("777.00"). */
  precio: string
  /** Precio normal, en pesos ("999.00"). */
  antes: string
  /** Fin de la oferta, en ISO. */
  fin: string
}

const MONTO = /^\d{1,6}(\.\d{1,2})?$/

/** Toma la respuesta de /api/products/prices y devuelve la oferta de la agenda, si la hay. */
export function leerOferta(data: unknown, ahora: Date = new Date()): OfertaAgenda | null {
  if (!Array.isArray(data)) return null
  const fila = data.find((f) => f && typeof f === 'object' && (f as { id?: unknown }).id === AGENDA_2027_PRODUCT_ID) as
    | { price?: unknown; regular_price?: unknown; on_sale?: unknown; sale_ends_at?: unknown }
    | undefined
  if (!fila || fila.on_sale !== true) return null
  const precio = String(fila.price ?? '')
  const antes = String(fila.regular_price ?? '')
  const fin = String(fila.sale_ends_at ?? '')
  if (!MONTO.test(precio) || !MONTO.test(antes) || Number(precio) >= Number(antes)) return null
  const termina = Date.parse(fin)
  if (!Number.isFinite(termina) || termina <= ahora.getTime()) return null
  return { precio, antes, fin: new Date(termina).toISOString() }
}

/** Sin tienda o sin oferta, la postal simplemente no muestra precio. */
export async function getOfertaAgenda(): Promise<OfertaAgenda | null> {
  try {
    const res = await fetch(`${STORE_API_URL}/api/products/prices?ids=${AGENDA_2027_PRODUCT_ID}`, {
      next: { revalidate: 60, tags: ['postal-oferta'] },
      signal: AbortSignal.timeout(1500)
    })
    if (!res.ok) return null
    const json = (await res.json()) as { data?: unknown }
    return leerOferta(json.data)
  } catch {
    return null
  }
}
