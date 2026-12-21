import { CONSENT_VERSION } from '@/lib/analytics/consent'
import { SITE } from '@/lib/seo'

import { ESTILOS_POSTAL } from './estilos'
import type { OfertaAgenda } from './oferta'

// Postal de Navidad: una página suelta, sin el encabezado ni el pie del sitio,
// pensada para abrirse desde una historia de Instagram o un mensaje.
// El dibujo, la animación y las descargas viven en public/postal-de-navidad/postal.js.

export const POSTAL_PATH = '/postal-de-navidad/'

// Slug de la ficha de la tarjeta de regalo en la tienda. Vacío, la postal no
// ofrece comprarla (sí abre y canjea las que ya existan).
export const TARJETA_REGALO_SLUG = 'tarjeta-de-regalo-agenda-2027'

const TITULO = 'Postal de Navidad con un deseo para 2027 · Numerología Cotidiana'
const DESCRIPCION =
  'Crea gratis una postal animada de Navidad con un deseo para 2027 o con el Año Personal de quien la recibe. Descárgala con música para tu historia o envíala por enlace.'

const esc = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

export function paginaPostal(
  opciones: { gaId?: string; regaloSlug?: string; oferta?: OfertaAgenda | null } = {}
): string {
  const gaId = opciones.gaId ?? ''
  const regalo = opciones.regaloSlug ?? TARJETA_REGALO_SLUG
  // Precio vigente de la agenda, tal como lo da la tienda. Sin oferta, no hay atributos.
  const oferta = opciones.oferta
    ? ` data-oferta-precio="${esc(opciones.oferta.precio)}" data-oferta-antes="${esc(opciones.oferta.antes)}" data-oferta-fin="${esc(opciones.oferta.fin)}"`
    : ''
  const url = `${SITE.url}${POSTAL_PATH}`
  const agenda =
    'https://tienda.numerologia-cotidiana.com/productos/agenda-numerologica-2027?utm_source=postal-navidad&utm_medium=referral&utm_campaign=navidad-2026'

  return `<!DOCTYPE html>
<html lang="es-MX" data-ga="${esc(gaId)}" data-consent="${CONSENT_VERSION}" data-regalo="${esc(regalo)}"${oferta}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(TITULO)}</title>
<meta name="description" content="${esc(DESCRIPCION)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#471327"><meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(SITE.name)}"><meta property="og:locale" content="es_MX">
<meta property="og:title" content="Una estrella para ti · Postal de Navidad"><meta property="og:description" content="Abre el sobre: te dedicaron un deseo para 2027.">
<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE.url}/postal-de-navidad/portada.jpg"><meta property="og:image:width" content="1000"><meta property="og:image:height" content="1250">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/images/logo_favicon.png"><link rel="apple-touch-icon" href="/images/logo_favicon.png">
<style>${ESTILOS_POSTAL}</style></head>
<body><header><div class="nav"><a href="${SITE.url}/" aria-label="Numerología Cotidiana"><img alt="Numerología Cotidiana" src="/postal-de-navidad/logo.png" width="330" height="81"></a><span class="brand">✦ &nbsp; Navidad 2026</span><div class="nav-actions"><a class="simple" href="${agenda}" target="_blank" rel="noopener" data-dest="agenda">Agenda 2027</a><button class="simple" id="reset">Empezar de nuevo</button></div></div></header>
<main id="main">
 <aside id="scene"><button id="customize" hidden>Personalizar ↓</button><button id="sound" aria-pressed="false" title="Activar música al abrir">♫ &nbsp; Música</button><audio id="music" preload="none" src="/postal-de-navidad/melodia.mp3"></audio><div class="orbit"></div><div class="orbit second"></div>
 <div class="stage"><canvas id="postal" width="1000" height="1250" aria-label="Vista previa de la tarjeta de Navidad"></canvas><div class="playrow"><button id="play">↻ &nbsp; Ver animación</button><button id="story"><svg width="15" height="21" viewBox="0 0 18 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.5" y="1.5" width="15" height="21" rx="3"/><path d="M9 6v10M5 12l4 4 4-4"/></svg>Descargar para historia</button></div><div class="playrow extras"><button id="save">↓ &nbsp; Guardar imagen</button><button id="movie" hidden>↓ Guardar video</button></div></div>
 </aside>
 <section id="right" tabindex="-1"><div id="steps"></div><div id="panel"><noscript><h1>Una estrella <i>para ti.</i></h1><p>Para crear tu postal de Navidad necesitas activar JavaScript en tu navegador.</p></noscript></div></section>
</main>
<footer><button id="privacy" class="link">Uso de datos</button> <span>·</span> <a class="link" href="${SITE.url}/">numerologia-cotidiana.com</a></footer>
<dialog id="dialog"><div class="closebar"><button id="close" aria-label="Cerrar ventana">×</button></div><div id="dialogContent"></div></dialog>
<template id="front"><div class="eyebrow">COLECCIÓN DE NAVIDAD</div><h1>Una estrella <i>para ti.</i></h1>
<div id="gift"></div>
<h3>¿Qué le deseas para 2027?</h3>
<div class="options two methods"><button data-method="birth" aria-pressed="false">Con su cumpleaños</button><button data-method="wish" aria-pressed="true">Elegir un número</button></div>
<div id="birth" hidden>
<p class="hint">Con el día y el mes calculamos su Año Personal 2027. La fecha se queda en tu dispositivo.</p>
<div id="dateFields"></div>
</div>
<div id="byWish"><p class="hint">Si no sabes cuándo cumple años, dedícale uno de estos nueve deseos.</p><div class="options triple wishes"></div></div>
<div id="meaning" role="status" aria-live="polite"></div>
<div class="flex names"><h3>Personaliza tu postal</h3><button class="link" id="clear">Borrar ejemplo</button></div>
<form id="compose" autocomplete="off" novalidate>
<div class="fields">
<label>Tu nombre<input type="text" id="from" maxlength="26" placeholder="Tu nombre" required></label>
<label>Para quién<input type="text" id="to" maxlength="26" placeholder="Su nombre" required></label></div>
<div class="flex"><label for="note">Tu dedicatoria</label><button id="idea" type="button" class="link">✦ Otra idea</button></div>
<textarea id="note" required maxlength="145" rows="3" placeholder="Escribe algo que solo tú le dirías…"></textarea>
<div class="end"><span class="micro" id="count"></span></div>
<div class="quick"><button type="button" class="secondary" data-act="replay">Ver animación</button><button type="button" class="primary" data-act="story">Descargar para historia</button></div>
<button type="button" id="link" class="primary" data-act="link">Enviar mi postal por enlace →</button>
<div id="linkStatus" role="status" aria-live="polite"></div>
<p class="fine" id="linkNote"></p>
<div id="guide"></div>
</form></template>
<script src="/postal-de-navidad/postal.js" defer></script>
</body></html>
`
}
