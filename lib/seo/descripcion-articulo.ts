import datos from './articulos-repetidos.generated.json'
import {
  decodificarEntidades,
  descripcionPropia,
  frasesDe,
  huella,
  type Repeticiones
} from './descripcion'

// Series de artículos heredados ("Número del Destino 1…22") que abren con el
// mismo texto. La lista sale de `npm run seo:articulos`; un artículo nuevo o
// editado cuya apertura no esté en ella conserva su descripción normal.

/** Hash corto (FNV-1a) para no guardar los textos completos. */
export function hashCorto(texto: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36)
}

/** Descripción normal: el arranque del artículo. */
export function aperturaDe(html: string | null | undefined, max = 155): string {
  const texto = decodificarEntidades((html ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/[\s ]+/g, ' ')
    .trim()
  return texto.length <= max ? texto : `${texto.slice(0, max).trim()}…`
}

const APERTURAS = new Set<string>(datos.aperturas)
const GENERICAS = datos.frases as Record<string, number>

export function getArticuloDescripcion(titulo: string, html: string | null | undefined): string {
  const apertura = aperturaDe(html)
  if (!APERTURAS.has(hashCorto(apertura))) return apertura
  const frases = frasesDe(html ?? '')
  const repeticiones: Repeticiones = new Map()
  for (const frase of frases) {
    const clave = huella(frase)
    const veces = GENERICAS[hashCorto(clave)]
    if (veces) repeticiones.set(clave, veces)
  }
  return descripcionPropia(titulo, frases, repeticiones)
}
