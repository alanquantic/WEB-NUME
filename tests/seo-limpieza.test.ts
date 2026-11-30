import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  getLegadoAlternativa,
  getLegadoBySlug,
  getLegadoSlugs,
  legadoEnPreparacion
} from '@/lib/legado/data'
import { getPersonalSlugs } from '@/lib/personales/data'
import seoRedirects from '@/lib/seo/redirects.generated.json'

const CARPETA = join(process.cwd(), 'components/jsons')
const archivos = readdirSync(CARPETA, { recursive: true, encoding: 'utf8' }).filter((archivo) =>
  archivo.endsWith('.json')
)
const leer = (archivo: string) => readFileSync(join(CARPETA, archivo), 'utf8')

describe('contenido publicado', () => {
  it('no trae relleno ni testimonios de plantilla', () => {
    expect(archivos.length).toBeGreaterThan(10)
    for (const archivo of archivos) {
      expect(leer(archivo), archivo).not.toMatch(
        /lorem ipsum|dolor sit amet|sadipscing|Insisted out differed|George Clint/i
      )
    }
  })

  it('el horóscopo mensual no menciona otros años', () => {
    const horoscopo = JSON.parse(leer('horoscopo-mensual-2027.json')) as { anio: number; contenido: unknown }
    const anios = JSON.stringify(horoscopo.contenido).match(/\b20\d\d\b/g) ?? []
    expect(anios.filter((anio) => Number(anio) !== horoscopo.anio)).toEqual([])
  })

  it('no hay páginas de prueba', () => {
    expect(getLegadoSlugs().filter((slug) => /^(test|prueba|demo)(-\d+)?$/.test(slug))).toEqual([])
  })
})

describe('páginas en preparación', () => {
  const enPreparacion = getLegadoSlugs().filter((slug) => legadoEnPreparacion(getLegadoBySlug(slug)!))

  it('son solo las que no tienen texto propio', () => {
    expect(enPreparacion.sort()).toEqual([
      'numerologia-de-negocios',
      'numerologia-de-relaciones',
      'numerologia-infantil',
      'recomendaciones-para-la-armonizacion-del-alma-11',
      'recomendaciones-para-la-armonizacion-del-alma-22',
      'situaciones-a-las-que-se-ve-expuesto-el-alma-11',
      'situaciones-a-las-que-se-ve-expuesto-el-alma-22'
    ])
  })

  it('Alma 11 y 22 conservan su página principal', () => {
    for (const numero of [11, 22]) {
      const { path } = getLegadoAlternativa(
        getLegadoBySlug(`situaciones-a-las-que-se-ve-expuesto-el-alma-${numero}`)!
      )
      expect(getPersonalSlugs()).toContain(path.slice(1))
    }
  })
})

describe('direcciones rescatadas', () => {
  const redirects = seoRedirects.redirects as Record<string, string>

  it('las que perdían visitas llevan a un contenido relacionado', () => {
    expect(redirects['/plantilla']).toBe('/pinaculo/')
    expect(redirects['/guia-pinaculo']).toBe('/como-calcular-los-numeros-de-tu-pinaculo-personal/')
    expect(redirects['/ppv_document_tags/pdf']).toBe('/como-calcular-los-numeros-de-tu-pinaculo-personal/')
    expect(redirects['/significado-22-numerosombra']).toBe('/significado-numero-ls-sombra/')
  })

  it('la página de prueba se retira (410) y nada apunta a una retirada', () => {
    const gone = new Set<string>(seoRedirects.gone)
    expect(gone.has('/test-2')).toBe(true)
    for (const [origen, destino] of Object.entries(redirects)) {
      expect(gone.has(destino.replace(/\/+$/, '')), origen).toBe(false)
    }
  })
})
