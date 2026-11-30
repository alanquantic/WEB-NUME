import legadoData from '@/components/jsons/legado/paginas.json'
import type { PersonalBloque } from '@/lib/personales/data'
import {
  contarRepeticiones,
  decodificarEntidades,
  descripcionPropia,
  frasesDe,
  type Repeticiones
} from '@/lib/seo/descripcion'

// Páginas heredadas del WordPress original que no tenían equivalente en el
// sitio nuevo. Se sirven en su URL original (/{slug}) para conservar el SEO.
// Generadas por "API NUME/scripts/convert-legado.cjs" desde el REST del WP.
export type LegadoPagina = {
  /** Slug con los números como N; agrupa páginas hermanas (p.ej. talentos-profesionales-numero-N). */
  familia: string
  numero: number | null
  /** Etiqueta corta para navegar entre hermanas: el número o la letra. */
  clave: string | number | null
  slug: string
  titulo: string
  etiqueta: string
  subtitulo: string
  bloques: PersonalBloque[]
}

const PAGINAS = (legadoData as { paginas: LegadoPagina[] }).paginas

const BY_SLUG = new Map(PAGINAS.map((pagina) => [pagina.slug, pagina]))

const BY_FAMILIA = new Map<string, LegadoPagina[]>()
for (const pagina of PAGINAS) {
  const hermanas = BY_FAMILIA.get(pagina.familia) ?? []
  hermanas.push(pagina)
  BY_FAMILIA.set(pagina.familia, hermanas)
}

export function getLegadoSlugs(): string[] {
  return PAGINAS.map((pagina) => pagina.slug)
}

export function getLegadoBySlug(slug: string): LegadoPagina | null {
  return BY_SLUG.get(slug) ?? null
}

/** Páginas de la misma familia (incluida la actual), solo si todas tienen clave. */
export function getLegadoHermanas(pagina: LegadoPagina): LegadoPagina[] {
  const hermanas = BY_FAMILIA.get(pagina.familia) ?? []
  if (hermanas.length < 2 || hermanas.some((item) => item.clave == null)) return []
  return hermanas
}

/**
 * Página sin texto propio todavía (el WordPress original solo tenía relleno). No
 * se indexa ni va en el sitemap; al agregarle contenido vuelve a salir sola.
 */
export function legadoEnPreparacion(pagina: LegadoPagina): boolean {
  return pagina.bloques.every((bloque) => bloque.tipo === 'titulo' || bloque.tipo === 'separador')
}

/** Contenido publicado más cercano al de una página en preparación. */
export function getLegadoAlternativa(pagina: LegadoPagina): { path: string; titulo: string } {
  const alma = /-alma-(\d+)$/.exec(pagina.slug)
  if (alma) {
    return {
      path: `/destino-y-pruebas-de-las-personas-con-alma-${alma[1]}`,
      titulo: `Destino y pruebas del Alma ${alma[1]}`
    }
  }
  switch (pagina.slug) {
    case 'numerologia-de-relaciones':
      return { path: '/numerologia-de-pareja', titulo: 'Numerología de pareja' }
    case 'numerologia-de-negocios':
      return { path: '/como-volver-tu-negocio-un-exito', titulo: '¿Cómo volver tu negocio un éxito?' }
    case 'numerologia-infantil':
      return { path: '/los-ninos-numero-1', titulo: 'Los niños número 1' }
    default:
      return { path: '/significado-los-numeros', titulo: 'Significado de los números' }
  }
}

/** Subtítulo del origen o arranque del primer bloque de texto. */
function descripcionBase(pagina: LegadoPagina, maxLen = 155): string {
  if (pagina.subtitulo.trim()) return pagina.subtitulo.trim()
  const bloque = pagina.bloques.find(
    (item): item is Extract<PersonalBloque, { tipo: 'html' | 'laura' | 'descripcion' }> =>
      item.tipo === 'html' || item.tipo === 'laura' || item.tipo === 'descripcion'
  )
  const texto = decodificarEntidades((bloque?.html ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
  if (texto.length <= maxLen) return texto
  const corte = texto.slice(0, maxLen)
  const finPalabra = corte.lastIndexOf(' ')
  return `${corte.slice(0, finPalabra > 0 ? finPalabra : maxLen)}…`
}

function frasesDePagina(pagina: LegadoPagina): string[] {
  return pagina.bloques.flatMap((bloque) =>
    bloque.tipo === 'html' || bloque.tipo === 'descripcion' ? frasesDe(bloque.html) : []
  )
}

// Se calculan una vez, al pedir la primera descripción.
let repetidas: { bases: Set<string>; frases: Repeticiones } | null = null

function getRepetidas() {
  if (!repetidas) {
    const veces = new Map<string, number>()
    for (const pagina of PAGINAS) {
      const base = descripcionBase(pagina)
      veces.set(base, (veces.get(base) ?? 0) + 1)
    }
    repetidas = {
      bases: new Set([...veces].filter(([, total]) => total > 1).map(([base]) => base)),
      frases: contarRepeticiones(PAGINAS.map(frasesDePagina))
    }
  }
  return repetidas
}

/**
 * Descripción para metadata. Conserva la del origen si ninguna otra página la
 * usa; si se repite (o es relleno o código de WordPress), se arma con el título y el texto
 * propio de la página.
 */
export function getLegadoDescripcion(pagina: LegadoPagina): string {
  const base = descripcionBase(pagina)
  const { bases, frases } = getRepetidas()
  if (base && !bases.has(base) && !/lorem ipsum|\[\w+[^\]]*\]/i.test(base)) return base
  return descripcionPropia(pagina.titulo, frasesDePagina(pagina), frases)
}
