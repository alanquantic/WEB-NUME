import { getOfertaAgenda } from '@/lib/postal-navidad/oferta'
import { paginaPostal } from '@/lib/postal-navidad/pagina'

// La postal es una página fija que se vuelve a armar como máximo cada minuto,
// para que el precio de la agenda sea siempre el de la tienda.
export const revalidate = 60

export async function GET() {
  const oferta = await getOfertaAgenda()
  return new Response(paginaPostal({ gaId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID, oferta }), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate'
    }
  })
}
