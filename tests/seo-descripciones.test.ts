import { describe, expect, it } from 'vitest'

import { getLegadoBySlug, getLegadoDescripcion, getLegadoSlugs } from '@/lib/legado/data'
import { getPersonalDescripcion, getPersonalEntryBySlug, getPersonalSlugs } from '@/lib/personales/data'
import { contarRepeticiones, descripcionPropia, frasesDe, MAX_DESCRIPCION } from '@/lib/seo/descripcion'
import { getSignificadoDescripcion, getSignificadoEntry, getSignificadoParams } from '@/lib/significados/data'
import { significadoPath } from '@/lib/significados/routes'

// Misma prioridad que app/(public)/[slug]/page.tsx.
const MIEMBROS = new Set(['mes-personal', 'ano-personal'])
const paginas = new Map<string, string>()
for (const { concepto, numero } of getSignificadoParams()) {
  const entry = getSignificadoEntry(concepto, numero)!
  paginas.set(significadoPath(concepto, numero).slice(1), getSignificadoDescripcion(entry.concepto, entry.numero))
}
for (const slug of getLegadoSlugs()) paginas.set(slug, getLegadoDescripcion(getLegadoBySlug(slug)!))
for (const slug of getPersonalSlugs()) {
  const { categoria, entry } = getPersonalEntryBySlug(slug)!
  paginas.set(slug, getPersonalDescripcion(categoria, entry, MIEMBROS.has(categoria.key) ? 2 : undefined))
}

// Páginas copiadas: mismo título y mismo texto. Se resuelven redirigiendo una de cada par.
const COPIAS = [
  '2024-ano-8-estas-listo-para-salir-de-los-limites-que-tu-mismo-te-impusiste-y-empezar-a-crear-un-nuevo-mundo-2',
  'significado-1-numerokarmaa'
]

describe('descripciones de las páginas', () => {
  it('ninguna se repite', () => {
    const porTexto = new Map<string, string[]>()
    for (const [slug, texto] of paginas) {
      if (!COPIAS.includes(slug)) porTexto.set(texto, [...(porTexto.get(texto) ?? []), slug])
    }
    expect([...porTexto.values()].filter((slugs) => slugs.length > 1)).toEqual([])
  })

  it('todas tienen texto limpio y sin relleno', () => {
    for (const [slug, texto] of paginas) {
      expect(texto.trim().length, slug).toBeGreaterThan(20)
      expect(texto, slug).not.toMatch(/lorem ipsum|gloriatur|accusam|\[(?:one_half|toggle)|<[a-z/]|&#?[a-z0-9]+;|undefined/i)
    }
  })

  it('cada número de una serie se identifica en su descripción', () => {
    for (const n of [1, 5, 11, 22]) {
      expect(paginas.get(`dia-personal-${n}`)).toMatch(new RegExp(`^Día Personal ${n}: `))
      expect(paginas.get(`significado-${n}-numerodestino`)).toMatch(new RegExp(`^Destino ${n}: `))
      expect(paginas.get(`debilidades-y-fortalezas-del-alma-${n}`)).toContain(`Alma ${n}: `)
    }
  })

  it('las categorías para miembros solo usan el adelanto público', () => {
    for (const slug of getPersonalSlugs()) {
      const { categoria, entry } = getPersonalEntryBySlug(slug)!
      if (!MIEMBROS.has(categoria.key)) continue
      const soloAdelanto = { ...entry, bloques: entry.bloques.slice(0, 2) }
      expect(getPersonalDescripcion(categoria, entry, 2)).toBe(getPersonalDescripcion(categoria, soloAdelanto, 2))
    }
  })
})

describe('descripcionPropia', () => {
  const genericas = contarRepeticiones([
    ['Las fortalezas del Alma 1 vienen a desarrollarse.'],
    ['Las fortalezas del Alma 2 vienen a desarrollarse.'],
    ['Las fortalezas del Alma 3 vienen a desarrollarse.']
  ])

  it('salta lo que comparte con sus hermanas aunque cambie el número', () => {
    expect(
      descripcionPropia('Alma 2', ['Las fortalezas del Alma 2 vienen a desarrollarse.', 'Sabe escuchar a los demás con paciencia.'], genericas)
    ).toBe('Alma 2: Sabe escuchar a los demás con paciencia.')
  })

  it('si todas las frases son genéricas usa las menos repetidas', () => {
    const tres = 'Texto que está en las tres páginas del grupo.'
    const cuatro = 'Texto que está en todas las páginas del sitio.'
    const repeticiones = contarRepeticiones([[cuatro, tres], [cuatro, tres], [cuatro, tres], [cuatro]])
    expect(descripcionPropia('Nivel I', [cuatro, tres], repeticiones)).toBe(`Nivel I: ${tres}`)
  })

  it('corta en palabra completa y dentro del límite', () => {
    const texto = descripcionPropia('Alma 2', ['palabra '.repeat(60).trim()], new Map())
    expect(texto.length).toBeLessThanOrEqual(MAX_DESCRIPCION)
    expect(texto).toMatch(/palabra…$/)
  })

  it('sin texto propio usa el título, nunca el relleno', () => {
    expect(descripcionPropia('Alma 11', frasesDe('<p>Lorem ipsum dolor sit amet, quo esse mundi. Sit ei alia adhuc gloriatur, impedit expetendis pro et.</p>'), new Map())).toBe(
      'Alma 11. Numerología Cotidiana, con Laura L. Rodríguez.'
    )
  })
})
