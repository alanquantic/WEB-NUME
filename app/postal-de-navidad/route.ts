import { paginaPostal } from '@/lib/postal-navidad/pagina'

// La postal es una página fija: se arma una sola vez al construir el sitio.
export const dynamic = 'force-static'

export function GET() {
  return new Response(paginaPostal({ gaId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID }), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate'
    }
  })
}
