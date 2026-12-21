import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { inicioDeAnio } from '@/lib/personales/anio'
import { AGENDA_2027_PRODUCT_ID, leerOferta } from '@/lib/postal-navidad/oferta'
import { paginaPostal, POSTAL_PATH, TARJETA_REGALO_SLUG } from '@/lib/postal-navidad/pagina'
import Person from '@/resources/person'

// La postal corre en el navegador como un archivo suelto. Aquí se leen de ese
// mismo archivo las tablas y la fórmula, para comprobar lo que de verdad se publica.
const guion = readFileSync(path.join(process.cwd(), 'public/postal-de-navidad/postal.js'), 'utf8')

function trozo(patron: RegExp): string {
  const hallado = guion.match(patron)
  if (!hallado) throw new Error(`No se encontró ${patron} en postal.js`)
  return hallado[0]
}

const { wishes, personal, yearNumber } = new Function(
  [
    trozo(/^const wishes=\[[\s\S]*?^\];/m),
    trozo(/^const personal=\[[\s\S]*?^\];/m),
    trozo(/^const daysIn=.*$/m),
    trozo(/^function yearNumber\(day,month\)\{[\s\S]*?^\}/m),
    'return { wishes, personal, yearNumber }'
  ].join('\n')
)() as {
  wishes: [number, string, string][]
  personal: [number, number, string, string][]
  yearNumber: (day: number, month: number) => number | null
}

const DIAS_POR_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

describe('Año Personal en la postal de Navidad', () => {
  it('coincide con la calculadora del sitio en los 366 cumpleaños', () => {
    const distintos: string[] = []
    DIAS_POR_MES.forEach((total, m) => {
      for (let d = 1; d <= total; d++) {
        const fecha = `1992-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
        const sitio = new Person({ birthDate: fecha }).calcPersonalYear(inicioDeAnio(2027))
        const postal = yearNumber(d, m + 1)
        if (sitio !== postal) distintos.push(`${fecha}: sitio ${sitio}, postal ${postal}`)
      }
    })
    expect(distintos).toEqual([])
  })

  it('tiene deseo y página de enero para cada Año Personal posible', () => {
    const posibles = new Set<number>()
    DIAS_POR_MES.forEach((total, m) => {
      for (let d = 1; d <= total; d++) posibles.add(yearNumber(d, m + 1) as number)
    })
    for (const anio of posibles) {
      expect(personal.some((p) => p[0] === anio), `falta el texto del Año Personal ${anio}`).toBe(true)
      expect(wishes.some((w) => w[0] === anio), `falta el deseo del número ${anio}`).toBe(true)
    }
  })

  it('rechaza fechas que no existen', () => {
    expect(yearNumber(30, 2)).toBeNull()
    expect(yearNumber(31, 4)).toBeNull()
    expect(yearNumber(0, 5)).toBeNull()
    expect(yearNumber(29, 2)).not.toBeNull()
  })

  it('usa el mes personal de enero que da la calculadora del sitio', () => {
    // Mes personal = Año Personal + mes, reducido. Enero suma 1.
    const reducir = (n: number) => {
      while (n > 9 && n !== 11 && n !== 22) n = String(n).split('').reduce((a, b) => a + Number(b), 0)
      return n
    }
    for (const [anio, enero] of personal) expect(enero, `enero del Año Personal ${anio}`).toBe(reducir(anio + 1))
  })
})

describe('página de la postal de Navidad', () => {
  const html = paginaPostal({ gaId: 'G-PRUEBA123' })

  it('se presenta con su dirección y sin restos del prototipo', () => {
    expect(POSTAL_PATH).toBe('/postal-de-navidad/')
    expect(html).toContain('<link rel="canonical" href="https://www.numerologia-cotidiana.com/postal-de-navidad/">')
    expect(html).toContain('data-ga="G-PRUEBA123"')
    expect(html).not.toMatch(/MUESTRA|SIN VALOR COMERCIAL|demo|Cómo probar/i)
    expect(guion).not.toMatch(/MUESTRA|SIN VALOR COMERCIAL/)
  })

  it('ofrece la tarjeta de regalo de la tienda, y se puede apagar', () => {
    expect(TARJETA_REGALO_SLUG).toBe('tarjeta-de-regalo-agenda-2027')
    expect(html).toContain('data-regalo="tarjeta-de-regalo-agenda-2027"')
    expect(paginaPostal({ regaloSlug: '' })).toContain('data-regalo=""')
    // El enlace a la ficha se arma en el navegador con ese slug y solo para quien crea la postal.
    expect(guion).toContain("const REGALO=root.regalo?TIENDA+'/productos/'+root.regalo+'?'+UTM:'';")
    expect(guion).toContain("REGALO&&!gift()&&!received?lnk(REGALO,'Regalarla a distancia con mi postal'")
  })

  it('no deja pasar código en los valores que recibe', () => {
    const raro = paginaPostal({ gaId: '"><script>alert(1)</script>' })
    expect(raro).not.toContain('<script>alert(1)</script>')
  })

  it('no escribe precios: se leen en la tienda', () => {
    expect(html).not.toMatch(/\$\s?\d/)
    expect(guion).not.toMatch(/\$\s?\d{3}/)
  })
})

describe('precio de la agenda en la postal', () => {
  const ahora = new Date('2026-12-21T18:00:00Z')
  const fila = {
    id: AGENDA_2027_PRODUCT_ID,
    price: '777.00',
    regular_price: '999.00',
    on_sale: true,
    sale_ends_at: '2026-12-26T06:00:00.000Z'
  }

  it('toma la oferta vigente que da la tienda', () => {
    expect(leerOferta([fila], ahora)).toEqual({ precio: '777.00', antes: '999.00', fin: '2026-12-26T06:00:00.000Z' })
  })

  it('no muestra precio sin oferta, con la oferta vencida o con datos raros', () => {
    expect(leerOferta([{ ...fila, on_sale: false }], ahora)).toBeNull()
    expect(leerOferta([fila], new Date('2026-12-26T06:00:00Z'))).toBeNull()
    expect(leerOferta([{ ...fila, price: '999.00' }], ahora)).toBeNull()
    expect(leerOferta([{ ...fila, price: '<b>1</b>' }], ahora)).toBeNull()
    expect(leerOferta([{ ...fila, sale_ends_at: null }], ahora)).toBeNull()
    expect(leerOferta([{ ...fila, id: 'otro' }], ahora)).toBeNull()
    expect(leerOferta(null, ahora)).toBeNull()
  })

  it('lo pasa a la página solo cuando hay oferta', () => {
    const con = paginaPostal({ oferta: { precio: '777.00', antes: '999.00', fin: '2026-12-26T06:00:00.000Z' } })
    expect(con).toContain('data-oferta-precio="777.00" data-oferta-antes="999.00" data-oferta-fin="2026-12-26T06:00:00.000Z"')
    expect(paginaPostal({ oferta: null })).not.toContain('data-oferta')
    expect(paginaPostal()).not.toContain('data-oferta')
  })

  it('la postal lo oculta al vencer y con una tarjeta de regalo', () => {
    expect(guion).toContain("if(gift()||!(fin>Date.now())||!(precio>0)||!(antes>precio))return '';")
    expect(guion).toContain("timeZone:'America/Mexico_City'")
  })
})

describe('dirección corta de la postal', () => {
  it('la que va impresa en la postal existe y lleva a la postal', () => {
    expect(guion).toContain("const DIRECCION_CORTA='numerologia-cotidiana.com/postal';")
    const config = readFileSync(path.join(process.cwd(), 'next.config.mjs'), 'utf8')
    expect(config).toContain(`{ source: '/postal/', destination: '${POSTAL_PATH}', permanent: false }`)
  })
})
