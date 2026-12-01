'use client'

import { useEffect, useState } from 'react'

import { fechaEn, mismaFecha, type Fecha } from '@/lib/hoy'

/**
 * Fecha del visitante. Empieza con la que calculó el servidor según su ubicación
 * (así no hay brinco ni error al hidratar), se ajusta a la del aparato y cambia
 * sola a medianoche.
 */
export function useFechaLocal(inicial: Fecha): Fecha {
  const [fecha, setFecha] = useState(inicial)

  useEffect(() => {
    const actualizar = () => {
      const local = fechaEn()
      setFecha((actual) => (mismaFecha(actual, local) ? actual : local))
    }
    actualizar()
    const timer = window.setInterval(actualizar, 30_000)
    document.addEventListener('visibilitychange', actualizar)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', actualizar)
    }
  }, [])

  return fecha
}
