#!/usr/bin/env node
// Genera lib/seo/articulos-repetidos.generated.json a partir de los artículos
// publicados (API pública): aperturas que usan dos o más artículos y frases
// genéricas de esas series. Uso: npm run seo:articulos (Node 22.18 o mayor).
import { readFileSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// Los módulos del sitio se importan sin extensión y con JSON, como en Next.
registerHooks({
  resolve(specifier, context, next) {
    const ts = /^\.\.?\//.test(specifier) && !/\.(mjs|ts|json)$/.test(specifier)
    return next(ts ? `${specifier}.ts` : specifier, context)
  },
  load(url, context, next) {
    if (!url.endsWith('.json')) return next(url, context)
    return { format: 'module', shortCircuit: true, source: `export default ${readFileSync(new URL(url), 'utf8')}` }
  }
})
const { contarRepeticiones, frasesDe, huella } = await import('../../lib/seo/descripcion')
const { aperturaDe, hashCorto } = await import('../../lib/seo/descripcion-articulo')

const API = process.env.API_URL ?? 'https://api-nume-production.up.railway.app/api/v1'
const LIMITE = 100
const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms))

async function pedir(ruta) {
  for (let intento = 1; ; intento++) {
    const res = await fetch(`${API}${ruta}`)
    if (res.ok) return res.json()
    if (res.status === 403) return null // solo para miembros: su texto no es público
    if (intento === 5 || (res.status !== 429 && res.status < 500)) {
      throw new Error(`La API respondió ${res.status} en ${ruta}`)
    }
    await pausa(2000 * intento)
  }
}

const lista = []
for (let page = 1; ; page++) {
  const { data } = await pedir(`/posts?page=${page}&limit=${LIMITE}`)
  lista.push(...data)
  if (data.length < LIMITE) break
}

// El listado trae el texto recortado; el completo solo viene en el detalle.
const posts = []
const pendientes = [...lista]
await Promise.all(
  Array.from({ length: 5 }, async () => {
    for (let post = pendientes.pop(); post; post = pendientes.pop()) {
      const detalle = await pedir(`/posts/${post.id}`)
      if (detalle) posts.push(detalle.item)
    }
  })
)

const veces = new Map()
for (const post of posts) {
  const apertura = aperturaDe(post.content_html)
  veces.set(apertura, (veces.get(apertura) ?? 0) + 1)
}
const repetidos = posts.filter((post) => veces.get(aperturaDe(post.content_html)) > 1)
const repeticiones = contarRepeticiones(posts.map((post) => frasesDe(post.content_html ?? '')))

const frases = {}
for (const post of repetidos) {
  for (const clave of frasesDe(post.content_html ?? '').map(huella)) {
    const total = repeticiones.get(clave) ?? 1
    if (total > 1) frases[hashCorto(clave)] = total
  }
}
const salida = {
  aperturas: [...new Set(repetidos.map((post) => hashCorto(aperturaDe(post.content_html))))].sort(),
  frases: Object.fromEntries(Object.entries(frases).sort(([a], [b]) => (a < b ? -1 : 1)))
}
writeFileSync(
  new URL('../../lib/seo/articulos-repetidos.generated.json', import.meta.url),
  `${JSON.stringify(salida, null, 1)}\n`
)
console.log(`${posts.length} artículos, ${repetidos.length} con apertura repetida, ${Object.keys(frases).length} frases genéricas`)
