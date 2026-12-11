import { describe, expect, it } from 'vitest'

import { ALL_GRANTED, DEFAULT_DENIED, type StoredConsent } from '@/lib/analytics/consent'
import {
  clarityConsentFrom,
  decideClarity,
  hasPersonalParams,
  isPrivatePath
} from '@/lib/analytics/clarity'

const accepted: StoredConsent = { v: 1, ts: 0, s: ALL_GRANTED }
const rejected: StoredConsent = { v: 1, ts: 0, s: DEFAULT_DENIED }

function decide(overrides: Partial<Parameters<typeof decideClarity>[0]> = {}) {
  return decideClarity({
    hostname: 'www.numerologia-cotidiana.com',
    pathname: '/',
    search: '',
    consent: null,
    testMode: false,
    ...overrides
  })
}

describe('Clarity: cuándo se carga', () => {
  it('sin respuesta al aviso de cookies se carga sin cookies', () => {
    expect(decide()).toEqual({
      load: true,
      consent: { ad_Storage: 'denied', analytics_Storage: 'denied' }
    })
  })

  it('si aceptó, se carga con cookies', () => {
    expect(decide({ consent: accepted })).toEqual({
      load: true,
      consent: { ad_Storage: 'granted', analytics_Storage: 'granted' }
    })
  })

  it('si rechazó, no se carga', () => {
    expect(decide({ consent: rejected })).toEqual({ load: false, reason: 'rejected' })
  })

  it('el dominio sin www también cuenta', () => {
    expect(decide({ hostname: 'numerologia-cotidiana.com' }).load).toBe(true)
  })

  it('vistas previas y local no mandan datos, salvo en modo prueba', () => {
    expect(decide({ hostname: 'web-nume-git-x.vercel.app' })).toEqual({ load: false, reason: 'host' })
    expect(decide({ hostname: 'localhost' })).toEqual({ load: false, reason: 'host' })
    expect(decide({ hostname: 'localhost', testMode: true }).load).toBe(true)
  })

  it('no se carga si la visita empieza en el panel, la cuenta o Mi carta', () => {
    for (const pathname of [
      '/perfil',
      '/perfil/',
      '/perfil/usuarios/12/',
      '/admin/',
      '/login/',
      '/registro',
      '/restablecer-contrasena/',
      '/verificar-correo',
      '/mi-carta/'
    ]) {
      expect(decide({ pathname })).toEqual({ load: false, reason: 'private' })
    }
  })

  it('no confunde páginas públicas que empiezan parecido', () => {
    expect(isPrivatePath('/perfiles-numerologicos/')).toBe(false)
    expect(isPrivatePath('/mi-carta-astral')).toBe(false)
    expect(decide({ pathname: '/mi-mapa-numerologico/' }).load).toBe(true)
  })

  it('no se carga si la dirección trae nombre, nacimiento, fecha, correo o token', () => {
    for (const search of [
      '?nombre=Ana%20L%C3%B3pez&nacimiento=1990-05-12',
      '?nacimiento=1990-05-12&mes=4',
      '?nacimiento=1990-05-12&fecha=2026-12-10',
      '?name=Ana',
      '?email=a%40b.com',
      '?token=abc'
    ]) {
      expect(decide({ pathname: '/mespersonal/', search })).toEqual({
        load: false,
        reason: 'personal-data'
      })
    }
  })

  it('otros parámetros no bloquean', () => {
    expect(hasPersonalParams('?q=numero+7')).toBe(false)
    expect(hasPersonalParams('?utm_source=facebook&fbclid=x')).toBe(false)
    expect(hasPersonalParams('')).toBe(false)
  })
})

describe('Clarity: permiso de cookies', () => {
  it('copia lo que la persona eligió en el aviso', () => {
    expect(clarityConsentFrom(null)).toEqual({ ad_Storage: 'denied', analytics_Storage: 'denied' })
    expect(clarityConsentFrom(ALL_GRANTED)).toEqual({
      ad_Storage: 'granted',
      analytics_Storage: 'granted'
    })
    expect(clarityConsentFrom(DEFAULT_DENIED)).toEqual({
      ad_Storage: 'denied',
      analytics_Storage: 'denied'
    })
  })
})
