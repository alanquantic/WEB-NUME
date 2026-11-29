import { describe, expect, it, vi } from 'vitest'

import { hashCorto } from '@/lib/seo/descripcion-articulo'

const generica = 'El número del Destino representa la máxima realización de nuestra vida.'
const cuerpo = (propio: string) => `<p>${generica}</p><p>${propio}</p>`

async function conDatos(datos: { aperturas: string[]; frases: Record<string, number> }) {
  vi.resetModules()
  vi.doMock('@/lib/seo/articulos-repetidos.generated.json', () => ({ default: datos }))
  return import('@/lib/seo/descripcion-articulo')
}

describe('descripción de artículos', () => {
  it('un artículo con apertura única conserva su arranque', async () => {
    const { getArticuloDescripcion } = await conDatos({ aperturas: [], frases: {} })
    expect(getArticuloDescripcion('Título', '<p>Un texto propio&nbsp;&#8211; con códigos &amp; todo.</p>')).toBe(
      'Un texto propio – con códigos & todo.'
    )
  })

  it('si la apertura se repite usa el título y el texto propio', async () => {
    const { aperturaDe, getArticuloDescripcion } = await conDatos({ aperturas: [], frases: {} })
    const { huella } = await import('@/lib/seo/descripcion')
    const uno = cuerpo('El héroe que supera los obstáculos de su camino.')
    expect(getArticuloDescripcion('Número del Destino 1', uno)).toBe(aperturaDe(uno))

    const mod = await conDatos({
      aperturas: [hashCorto(aperturaDe(uno))],
      frases: { [hashCorto(huella(generica))]: 11 }
    })
    expect(mod.getArticuloDescripcion('Número del Destino 1', uno)).toBe(
      'Número del Destino 1: El héroe que supera los obstáculos de su camino.'
    )
  })

  it('sin contenido no falla', async () => {
    const { getArticuloDescripcion } = await conDatos({ aperturas: [], frases: {} })
    expect(getArticuloDescripcion('Título', null)).toBe('')
  })
})
