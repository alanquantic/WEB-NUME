// Descripciones (<meta name="description">) propias de cada página: su título
// más sus primeras frases propias. Las que se repiten en sus páginas hermanas
// ("Las fortalezas del alma son…") no la distinguen.

/** Largo que los buscadores suelen mostrar completo. */
export const MAX_DESCRIPCION = 155
const MIN_FRASE = 35
/** Una frase en dos páginas aún las describe (el título las distingue); en más, es genérica. */
const MAX_REPETICIONES = 2

const ENTIDADES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  laquo: '«',
  raquo: '»',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’'
}

export function decodificarEntidades(texto: string): string {
  return texto
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (todo, nombre: string) => ENTIDADES[nombre.toLowerCase()] ?? todo)
}

const FIN_DE_BLOQUE = /<\/(?:p|li|h[1-6]|div|ul|ol)>|<br\s*\/?>/gi

/** HTML → líneas de texto plano (una por párrafo), sin viñetas decorativas. */
function lineas(html: string): string[] {
  return decodificarEntidades(html.replace(FIN_DE_BLOQUE, '\n').replace(/<[^>]+>/g, ''))
    .split('\n')
    .map((linea) =>
      linea
        .replace(/[\p{Extended_Pictographic}​-‍️◊●•►▪]/gu, '')
        .replace(/[\s ]+/g, ' ')
        .replace(/\s*·\s*/g, ' ')
        .replace(/ ([.,;:!?])/g, '$1')
        .trim()
    )
    .filter(Boolean)
}

/** Frases aprovechables de un HTML: completas, con contenido y sin texto de relleno. */
export function frasesDe(html: string): string[] {
  return lineas(html)
    .flatMap((linea) => linea.split(/(?<=[.!?…][”"»)]?)\s+(?=[¿¡“"«(]?[A-ZÁÉÍÓÚÑ0-9])/u))
    // Sin rótulos iniciales ("MISIÓN NÚMERO PERSONAL 2: La decisión…").
    .map((frase) => frase.replace(/^[·\s]+|^(?=.{8,}?:)[\p{Lu}\d\s()/.,–-]+:\s+(?=[¿¡“"]?\p{Lu})/gu, '').replace(/·+$/, '').trim())
    .filter(
      (frase) =>
        frase.length >= MIN_FRASE &&
        // Texto de relleno: latín, sin ninguna palabra común del español.
        /(?<!\p{L})(de|del|la|el|los|las|que|en|tu|su|un|una|con|por|para|se|y|es)(?!\p{L})/iu.test(frase) &&
        !/lorem ipsum|dolor sit amet/i.test(frase) &&
        !/^(calcula|conoce|descubre|lee|ver|haz clic)\b.*\baqu[ií](?=\W|$)/i.test(frase) &&
        // Instrucciones de cálculo y listas de nombres: no describen la página.
        !/^(si al sumar|si es así|personalidades con|ejemplos de)\b/i.test(frase) &&
        // Entidades mal escritas ("qu&aeacute;") y códigos de WordPress ("[one_half]").
        !/&[a-z]+;|\[\/?\w+[^\]]*\]/i.test(frase) &&
        // Fragmentos, rótulos en mayúsculas, direcciones y precios de avisos viejos.
        !/^[\p{Ll}\d]/u.test(frase) &&
        /\p{Ll}/u.test(frase.replace(/^\P{L}*\p{L}+/u, '')) &&
        !/\$\s?\d|\b(costo total|colonia|media cuadra|una cuadra|duración)\b/i.test(frase) &&
        !/[:–—-]$/.test(frase)
    )
}

/** Misma frase con otro número ("Alma 5" / "Alma 6") cuenta como repetida. */
export function huella(frase: string): string {
  return frase
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\d+/g, 'n')
    .replace(/[^a-z]+/g, ' ')
    .trim()
}

/** En cuántas páginas del grupo aparece cada frase. */
export type Repeticiones = Map<string, number>

export function contarRepeticiones(paginas: string[][]): Repeticiones {
  const veces: Repeticiones = new Map()
  for (const frases of paginas) {
    for (const clave of new Set(frases.map(huella))) veces.set(clave, (veces.get(clave) ?? 0) + 1)
  }
  return veces
}

function recortar(texto: string, max: number): string {
  if (texto.length <= max) return texto
  const corte = texto.slice(0, max - 1)
  const palabra = corte.slice(0, Math.max(corte.lastIndexOf(' '), 0)) || corte
  // Sin dejar colgada una coma o una palabra de enlace ("… y de la…").
  let limpio = palabra
  for (let previo = ''; previo !== limpio; ) {
    previo = limpio
    limpio = limpio
      .replace(/[\s,;:.–—-]+$/u, '')
      .replace(/ (?:a|al|ante|así|como|con|de|del|e|el|en|es|esta|este|la|las|lo|los|más|muy|ni|o|para|pero|por|que|se|ser|si|sin|sobre|su|sus|tan|te|tu|tus|u|un|una|y|ya)$/iu, '')
  }
  return `${limpio}…`
}

/**
 * "Título: frases propias", hasta 155 caracteres. Si todas son genéricas
 * usa las menos repetidas (el título ya la distingue) y, sin texto
 * aprovechable, solo el título.
 */
export function descripcionPropia(
  titulo: string,
  frases: string[],
  repeticiones: Repeticiones,
  max = MAX_DESCRIPCION
): string {
  const prefijo = titulo.replace(/\s+/g, ' ').trim()
  const veces = (frase: string) => repeticiones.get(huella(frase)) ?? 1
  const limite = Math.max(MAX_REPETICIONES, Math.min(...frases.map(veces)))
  const propias = frases.filter((frase) => veces(frase) <= limite)
  if (propias.length === 0) {
    return recortar(`${prefijo}. Numerología Cotidiana, con Laura L. Rodríguez.`, max)
  }

  const inicio = /[?!.:]$/.test(prefijo) ? `${prefijo} ` : `${prefijo}: `
  let texto = `${inicio}${propias[0]}`
  if (texto.length > max) return recortar(texto, max)
  for (const frase of propias.slice(1)) {
    if (texto.length + 1 + frase.length > max) break
    texto += ` ${frase}`
  }
  return texto
}
