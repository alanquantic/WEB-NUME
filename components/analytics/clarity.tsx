'use client'

import { useEffect } from 'react'

import { readConsent } from '@/lib/analytics'
import { CLARITY_TEST_KEY, decideClarity, startClarityOnce } from '@/lib/analytics/clarity'

// Carga Microsoft Clarity una vez por pestaña, después de que la página ya
// funciona. Las reglas (dominio, zonas privadas, datos personales en la
// dirección y cookies) están en lib/analytics/clarity.ts.
export function ClarityAnalytics() {
  useEffect(() => {
    let testMode = false
    try {
      testMode = window.localStorage.getItem(CLARITY_TEST_KEY) === '1'
    } catch {
      // Navegación privada sin localStorage: se queda en false.
    }

    startClarityOnce(
      decideClarity({
        hostname: window.location.hostname,
        pathname: window.location.pathname,
        search: window.location.search,
        consent: readConsent(),
        testMode
      })
    )
  }, [])

  return null
}
