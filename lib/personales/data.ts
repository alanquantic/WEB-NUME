import almaData from '@/components/jsons/personales/alma.json'
import anoPersonalData from '@/components/jsons/personales/ano-personal.json'
import diaPersonalData from '@/components/jsons/personales/dia-personal.json'
import guiasData from '@/components/jsons/personales/guias.json'
import mesPersonalData from '@/components/jsons/personales/mes-personal.json'
import nombreActivoData from '@/components/jsons/personales/nombre-activo.json'
import nombreActivoGuiaData from '@/components/jsons/personales/nombre-activo-guia.json'
import numeroDelNombreData from '@/components/jsons/personales/numero-del-nombre.json'
import numeroDelNombreGuiaData from '@/components/jsons/personales/numero-del-nombre-guia.json'
import numeroPersonalData from '@/components/jsons/personales/numero-personal.json'
import semanaData from '@/components/jsons/personales/semana.json'

import type { PersonalCategoriaKey } from '@/lib/personales/routes'
import { contarRepeticiones, descripcionPropia, frasesDe } from '@/lib/seo/descripcion'

// Bloques generados por "API NUME/scripts/convert-personales.cjs" a partir del
// contenido Elementor del sitio WordPress original. El HTML viene ya limpio
// (solo etiquetas de prosa y enlaces), pero igual se sanitiza al renderizar.
export type PersonalBloque =
  | { tipo: 'titulo'; texto: string }
  | { tipo: 'html'; html: string }
  | { tipo: 'laura'; pre: string; titulo: string; html: string }
  | { tipo: 'frases'; titulo: string; frases: string[] }
  | { tipo: 'imagen'; src: string; alt: string }
  | { tipo: 'galeria'; items: { src: string; alt?: string }[] }
  | { tipo: 'descripcion'; icono: string; titulo: string; html: string }
  | { tipo: 'carrusel'; items: { src: string; caption?: string }[] }
  | { tipo: 'separador' }

export type PersonalNumero = {
  numero: number
  slug: string
  titulo: string
  etiqueta: string
  subtitulo: string
  bloques: PersonalBloque[]
}

export type PersonalCategoria = {
  key: PersonalCategoriaKey
  nombre: string
  etiqueta: string
  descripcion: string
  numeros: PersonalNumero[]
}

const numerosDe = (data: unknown): PersonalNumero[] =>
  (data as { numeros: PersonalNumero[] }).numeros

const CATEGORIAS: PersonalCategoria[] = [
  {
    key: 'numero-personal',
    nombre: 'Número Personal',
    etiqueta: 'Mi esencia',
    descripcion:
      'Tu esencia y tu verdadero yo: características, fortalezas, amor y vocación de cada Número Personal.',
    numeros: numerosDe(numeroPersonalData)
  },
  {
    key: 'alma',
    nombre: 'Número del Alma',
    etiqueta: 'Mi misión',
    descripcion:
      'Destino y pruebas de tu alma: la misión que viniste a cumplir según tu Número del Alma.',
    numeros: numerosDe(almaData)
  },
  {
    key: 'dia-personal',
    nombre: 'Día Personal',
    etiqueta: 'Mi energía de hoy',
    descripcion:
      'Aprovecha la energía de tu Día Personal: recomendaciones y precauciones para tu día.',
    numeros: numerosDe(diaPersonalData)
  },
  {
    key: 'semana',
    nombre: 'Semana Personal',
    etiqueta: 'Mi energía de la semana',
    descripcion:
      'La vibración de tu Semana Personal: claves para fluir con la energía de estos días.',
    numeros: numerosDe(semanaData)
  },
  {
    key: 'mes-personal',
    nombre: 'Mes Personal',
    etiqueta: 'Mi energía del mes',
    descripcion:
      'Qué aprender, qué impulsar y qué cuidar durante la vibración de tu Mes Personal.',
    numeros: numerosDe(mesPersonalData)
  },
  {
    key: 'ano-personal',
    nombre: 'Año Personal 2026',
    etiqueta: 'Mi año 2026',
    descripcion:
      'La lección que te toca vivir este 2026 según tu Año Personal: claves y aprendizajes.',
    numeros: numerosDe(anoPersonalData)
  },
  {
    key: 'nombre-activo',
    nombre: 'Nombre Activo',
    etiqueta: 'La energía de tu primer nombre',
    descripcion:
      'La señal que envía tu Nombre Activo a los demás: la vibración del nombre que usas a diario.',
    numeros: numerosDe(nombreActivoData)
  },
  {
    key: 'numero-del-nombre',
    nombre: 'El Poder del Nombre',
    etiqueta: 'Tu realización en el mundo',
    descripcion:
      'El número de tu nombre completo revela tu poder de realización en el mundo: talentos, retos y vocación.',
    numeros: numerosDe(numeroDelNombreData)
  }
]

const ENTRIES_BY_SLUG = new Map<string, { categoria: PersonalCategoria; entry: PersonalNumero }>()
for (const categoria of CATEGORIAS) {
  for (const entry of categoria.numeros) {
    ENTRIES_BY_SLUG.set(entry.slug, { categoria, entry })
  }
}

export function getPersonalCategorias(): PersonalCategoria[] {
  return CATEGORIAS
}

export function getPersonalCategoria(key: PersonalCategoriaKey): PersonalCategoria | null {
  return CATEGORIAS.find((categoria) => categoria.key === key) ?? null
}

export function getPersonalEntryBySlug(slug: string) {
  return ENTRIES_BY_SLUG.get(slug) ?? null
}

function frasesDeEntrada(entry: PersonalNumero, maxBloques?: number): string[] {
  // Los bloques "laura" explican el concepto y son iguales en todos los números.
  return entry.bloques
    .slice(0, maxBloques)
    .flatMap((bloque) => (bloque.tipo === 'html' ? frasesDe(bloque.html) : []))
}

/**
 * Descripción para metadata: el subtítulo del origen o, si no tiene, el título
 * con el texto propio del número. `maxBloques` limita el texto al adelanto
 * público en las categorías para miembros.
 */
export function getPersonalDescripcion(
  categoria: PersonalCategoria,
  entry: PersonalNumero,
  maxBloques?: number
): string {
  const subtitulo = entry.subtitulo.trim()
  if (subtitulo) return subtitulo
  const repeticiones = contarRepeticiones(
    categoria.numeros.map((item) => frasesDeEntrada(item, maxBloques))
  )
  return descripcionPropia(entry.titulo, frasesDeEntrada(entry, maxBloques), repeticiones)
}

export function getPersonalSlugs(): string[] {
  return [...ENTRIES_BY_SLUG.keys()]
}

// ── Páginas guía (destino de los botones "Leer Más") ────────────────────────

export type GuiaBloque =
  | { tipo: 'titulo'; texto: string }
  | { tipo: 'html'; html: string }
  | { tipo: 'acordeon'; items: { titulo: string; html: string }[] }

export type GuiaPersonal = {
  slug: string
  titulo: string
  bloques: GuiaBloque[]
}

const GUIAS = (guiasData as unknown as { guias: GuiaPersonal[] }).guias

// Metadatos por guía: descripción SEO y categoría cuyos números se enlazan.
export const GUIA_META: Record<
  string,
  { descripcion: string; categoria: PersonalCategoriaKey; toolKey: string }
> = {
  'numerologia-cotidiana-horoscopo-ano-personal': {
    descripcion:
      'Qué es el Año Personal, cómo marca los ciclos de 9 años y qué lección te acompaña este 2026.',
    categoria: 'ano-personal',
    toolKey: 'personales-ano-personal'
  },
  'mes-personal': {
    descripcion:
      'Qué es el Mes Personal y qué energía vibra en cada uno de tus meses del año.',
    categoria: 'mes-personal',
    toolKey: 'personales-mes-personal'
  },
  'semana-personal': {
    descripcion:
      'Qué es la Semana Personal, cómo se calcula y qué vibración trae cada semana del mes.',
    categoria: 'semana',
    toolKey: 'personales-semana'
  }
}

export function getGuiaBySlug(slug: string): GuiaPersonal | null {
  return GUIAS.find((guia) => guia.slug === slug) ?? null
}

export function getGuiaSlugs(): string[] {
  return GUIAS.map((guia) => guia.slug)
}

/** Guía del Nombre Activo (post del sitio original), embebida en /nombreactivo. */
export function getNombreActivoGuia(): GuiaPersonal {
  return nombreActivoGuiaData as unknown as GuiaPersonal
}

/** Guía del Significado del Nombre (página del sitio original), embebida en /significado-de-tu-nombre. */
export function getNumeroDelNombreGuia(): GuiaPersonal {
  return numeroDelNombreGuiaData as unknown as GuiaPersonal
}

// ── Resúmenes cortos (landing "Mi mapa numerológico") ───────────────────────

function stripHtmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;|&#822[01];/gi, '"')
    .replace(/&#821[67];/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Devuelve un resumen corto del contenido de una categoría/número: el
 * subtítulo del origen si existe o, si no, el arranque del primer bloque de
 * texto cortado en el fin de oración más cercano a `maxLen`.
 */
export function getPersonalResumen(
  key: PersonalCategoriaKey,
  numero: number | string,
  maxLen = 250
): string | null {
  const parsed = typeof numero === 'string' ? Number(numero) : numero
  if (!Number.isFinite(parsed)) return null

  const categoria = getPersonalCategoria(key)
  const entry = categoria?.numeros.find((item) => item.numero === parsed)
  if (!entry) return null

  const subtitulo = (entry.subtitulo ?? '').trim()
  if (subtitulo) return subtitulo

  const bloque = entry.bloques.find(
    (item): item is Extract<PersonalBloque, { tipo: 'html' }> => item.tipo === 'html'
  )
  if (!bloque) return null

  const texto = stripHtmlToText(bloque.html)
  if (!texto) return null
  if (texto.length <= maxLen) return texto

  const corte = texto.slice(0, maxLen)
  const finOracion = corte.lastIndexOf('.')
  if (finOracion > maxLen * 0.5) return corte.slice(0, finOracion + 1)

  const finPalabra = corte.lastIndexOf(' ')
  return `${corte.slice(0, finPalabra > 0 ? finPalabra : maxLen)}…`
}
