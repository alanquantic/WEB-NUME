import { describe, expect, it } from 'vitest'

import { fechaEn, fechaLarga, hoyParaCalculo, mediodiaUtc, mismaFecha, zonaValida, ZONA_PREDETERMINADA } from '@/lib/hoy'
import Person from '@/resources/person'
import Universal from '@/resources/universal'

const MX = 'America/Mexico_City'
const texto = ({ year, month, day }: { year: number; month: number; day: number }) => `${year}-${month}-${day}`
// Horas de México (UTC-6).
const enMexico = (iso: string) => new Date(`${iso}-06:00`)

describe('hoy según dónde está la persona', () => {
  it('en México sigue siendo hoy después de las 6 pm', () => {
    for (const hora of ['17:59:59', '18:00:00', '23:59:59']) {
      expect(texto(fechaEn(MX, enMexico(`2026-11-30T${hora}`)))).toBe('2026-11-30')
    }
    expect(texto(fechaEn(MX, enMexico('2026-12-01T00:00:00')))).toBe('2026-12-1')
  })

  it('cada lugar ve su propio día en el mismo instante', () => {
    const instante = enMexico('2026-11-30T18:30:00')
    expect(texto(fechaEn('America/Los_Angeles', instante))).toBe('2026-11-30')
    expect(texto(fechaEn('America/Bogota', instante))).toBe('2026-11-30')
    expect(texto(fechaEn('Europe/Madrid', instante))).toBe('2026-12-1')
    expect(texto(fechaEn('Asia/Tokyo', instante))).toBe('2026-12-1')
  })

  it('respeta el horario de verano', () => {
    // Los Ángeles: UTC-7 en julio, UTC-8 en enero.
    expect(texto(fechaEn('America/Los_Angeles', new Date('2026-07-02T06:59:00Z')))).toBe('2026-7-1')
    expect(texto(fechaEn('America/Los_Angeles', new Date('2026-01-02T07:59:00Z')))).toBe('2026-1-1')
  })

  it('sin zona usa el día del aparato', () => {
    expect(texto(fechaEn(undefined, new Date(2026, 10, 30, 23, 59)))).toBe('2026-11-30')
  })

  it('una zona inválida o ausente cae en México', () => {
    expect(zonaValida('Europe/Madrid')).toBe('Europe/Madrid')
    for (const mala of [null, undefined, '', 'Marte/Olimpo', '<script>']) {
      expect(zonaValida(mala)).toBe(ZONA_PREDETERMINADA)
    }
  })

  it('compara y escribe fechas', () => {
    const fecha = { year: 2026, month: 11, day: 30 }
    expect(mismaFecha(fecha, { ...fecha })).toBe(true)
    expect(mismaFecha(fecha, { ...fecha, day: 29 })).toBe(false)
    expect(fechaLarga(fecha)).toBe('30 de noviembre de 2026')
  })
})

describe('los números siguen al día de la persona', () => {
  const universal = new Universal()

  it('la Energía Colectiva no se adelanta en fin de mes', () => {
    const noche = fechaEn(MX, enMexico('2026-11-30T20:00:00'))
    // 2026 = 10 → 1; mes 1 + 11 = 12 → 3; día 1 + 11 + 30 = 42 → 6
    expect(universal.calcUniversalMonth(noche)).toBe(3)
    expect(universal.calcUniversalDay(noche)).toBe(6)
  })

  it('el Año Universal 11 empieza a la medianoche de cada lugar', () => {
    const noche = enMexico('2026-12-31T23:59:59')
    expect(universal.calcUniversalYear(fechaEn(MX, noche).year)).toBe(1)
    expect(universal.calcUniversalYear(fechaEn('Europe/Madrid', noche).year)).toBe(11)
    expect(universal.calcUniversalYear(fechaEn(MX, enMexico('2027-01-01T00:00:00')).year)).toBe(11)
  })

  it('día, semana y mes personal no brincan a las 6 pm', () => {
    const person = new Person({ birthDate: '1990-05-15' })
    const tarde = hoyParaCalculo(MX, enMexico('2026-11-30T12:00:00'))
    const noche = hoyParaCalculo(MX, enMexico('2026-11-30T23:59:59'))
    expect(noche).toEqual(tarde)
    expect(person.calcPersonalDay(noche)).toBe(person.calcPersonalDay(mediodiaUtc({ year: 2026, month: 11, day: 30 })))
    // 2026 + 5 + 15 → 3; mes 3 + 11 = 14 → 5 (en diciembre sería 6)
    expect(person.calcPersonalMonth(noche, noche)).toBe(5)
    expect(person.calcPersonalWeek(noche)).toBe(person.calcPersonalWeek(tarde))
  })

  it('la etapa personal usa el año de la persona', () => {
    const person = new Person({ birthDate: '1990-05-15' })
    expect(person.getLifeStage(hoyParaCalculo(MX, enMexico('2026-12-31T23:00:00')))).toBe(
      person.getLifeStage(mediodiaUtc({ year: 2026, month: 6, day: 1 }))
    )
  })
})
