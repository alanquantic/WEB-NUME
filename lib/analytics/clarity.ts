import Clarity from '@microsoft/clarity'

import type { ConsentSettings, StoredConsent } from './consent'
import { SENSITIVE_QUERY_PARAMS } from './gtag'

// Microsoft Clarity: grabaciones de visitas y mapas de calor.
// El id no es secreto: va en el HTML de cualquier sitio que usa Clarity.
// Sitio, tienda y Numerathum comparten este proyecto; la etiqueta "sitio"
// los separa en el panel de Clarity.
export const CLARITY_PROJECT_ID = 'zr4le2tzkf'
export const CLARITY_SITE_TAG = 'web'

// Solo producción manda datos. En vistas previas o local se activa a mano en
// un navegador para probar: localStorage.setItem('nume_clarity_prueba', '1')
export const CLARITY_HOSTS = ['www.numerologia-cotidiana.com', 'numerologia-cotidiana.com']
export const CLARITY_TEST_KEY = 'nume_clarity_prueba'

// Zonas con datos de cuentas o resultados guardados. Si la visita empieza
// aquí, Clarity no se carga en esa pestaña. Si alguien entra después desde
// una página pública, su contenido va oculto con data-clarity-mask.
const PRIVATE_PREFIXES = [
  '/perfil',
  '/admin',
  '/login',
  '/registro',
  '/olvide-contrasena',
  '/restablecer-contrasena',
  '/verificar-correo',
  '/mi-carta'
]

export type ClarityConsent = {
  ad_Storage: 'granted' | 'denied'
  analytics_Storage: 'granted' | 'denied'
}

export type ClarityBlockReason = 'host' | 'private' | 'personal-data' | 'rejected'

export type ClarityDecision =
  | { load: true; consent: ClarityConsent }
  | { load: false; reason: ClarityBlockReason }

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

// Nombre, fecha de nacimiento, correo o tokens en la dirección. Clarity guarda
// la dirección completa de cada página y no hay forma de quitarle parámetros.
export function hasPersonalParams(search: string): boolean {
  const params = new URLSearchParams(search)
  return SENSITIVE_QUERY_PARAMS.some((key) => params.has(key))
}

// Lo mismo que el aviso de cookies hace con Google Analytics:
// sin respuesta, Clarity funciona sin cookies; si acepta, con cookies;
// si rechazó, no se carga.
export function clarityConsentFrom(settings: ConsentSettings | null): ClarityConsent {
  if (!settings) return { ad_Storage: 'denied', analytics_Storage: 'denied' }
  return { ad_Storage: settings.ad_storage, analytics_Storage: settings.analytics_storage }
}

export function decideClarity(input: {
  hostname: string
  pathname: string
  search: string
  consent: StoredConsent | null
  testMode: boolean
}): ClarityDecision {
  if (!input.testMode && !CLARITY_HOSTS.includes(input.hostname)) return { load: false, reason: 'host' }
  if (isPrivatePath(input.pathname)) return { load: false, reason: 'private' }
  if (hasPersonalParams(input.search)) return { load: false, reason: 'personal-data' }
  if (input.consent?.s.analytics_storage === 'denied') return { load: false, reason: 'rejected' }
  return { load: true, consent: clarityConsentFrom(input.consent?.s ?? null) }
}

let started = false

// Se decide una sola vez por pestaña, con la dirección con la que llegó la
// visita. Si llegó con datos personales en la dirección, Clarity no se carga
// en toda la pestaña: al volver atrás grabaría esa dirección.
export function startClarityOnce(decision: ClarityDecision) {
  if (started || !decision.load) return
  started = true
  try {
    Clarity.init(CLARITY_PROJECT_ID)
    Clarity.consentV2(decision.consent)
    Clarity.setTag('sitio', CLARITY_SITE_TAG)
  } catch {
    // Un bloqueador de anuncios no debe romper el sitio.
  }
}

// El aviso de cookies avisa aquí cuando la persona acepta o rechaza.
export function syncClarityConsent(settings: ConsentSettings) {
  if (!started) return
  try {
    Clarity.consentV2(clarityConsentFrom(settings))
  } catch {
    // Igual que arriba.
  }
}
