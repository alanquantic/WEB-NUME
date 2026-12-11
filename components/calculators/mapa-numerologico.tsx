'use client'

import { Share2 } from 'lucide-react'
import type { Route } from 'next'
import Link from 'next/link'
import { startTransition, useEffect, useState } from 'react'

import { PinnacleDiagram } from '@/components/calculators/pinnacle-diagram'
import { CountUp } from '@/components/ui/count-up'
import { FacebookIcon, TelegramIcon, WhatsappIcon } from '@/components/ui/icons'
import { SparkleField } from '@/components/ui/sparkle-field'
import { getToolIcon } from '@/components/ui/tool-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { trackCalculatorSubmit, useCalculatorView } from '@/lib/analytics/calculator'
import { calculateExpression } from '@/lib/numerology/expression'
import { calculateLifePath } from '@/lib/numerology/life-path'
import { calculateMaturity } from '@/lib/numerology/maturity'
import { getMeaning } from '@/lib/numerology/meanings'
import { personalPagePath, type PersonalCategoriaKey } from '@/lib/personales/routes'
import { addSavedResult } from '@/lib/saved-results'
import Person from '@/resources/person'
import { useUserDefaults } from '@/stores/user-defaults'
import { hoyParaCalculo } from '@/lib/hoy'

type MapItem = {
  label: string
  value: number | string
  href: string
  /** Ruta base de la herramienta: se usa para el icono y como fallback del link. */
  iconHref: string
}

type MapGroup = {
  title: string
  items: MapItem[]
}

type MapData = {
  name: string
  birthDate: string
  groups: MapGroup[]
}

function clean(value: number | string | false | null | undefined): number | string {
  if (value === false || value === null || value === undefined || value === '') return '—'
  return value
}

/**
 * Construye un item del mapa. Si el número obtenido tiene página de contenido
 * propia (categoría "personales"), el link apunta a ella; si no, a la
 * herramienta genérica.
 */
function mapItem(
  label: string,
  rawValue: number | string | false | null | undefined,
  toolHref: string,
  categoria?: PersonalCategoriaKey
): MapItem {
  const value = clean(rawValue)
  const personalHref = categoria ? personalPagePath(categoria, value) : null
  return { label, value, href: personalHref ?? toolHref, iconHref: toolHref }
}

function buildMap(fullName: string, birthDate: string): MapData | null {
  const name = fullName.replace(/\s+/g, ' ').trim()
  if (!name || !birthDate) return null

  try {
    const person = new Person({ birthDate })
    const hoy = hoyParaCalculo()
    const expression = calculateExpression(name)

    const groups: MapGroup[] = [
      {
        title: 'Tu esencia',
        items: [
          mapItem(
            'Camino de vida',
            calculateLifePath({ birthDate }).lifePathNumber,
            '/mi-camino-de-vida'
          ),
          mapItem('Número personal', person.calcPersonalNumber(), '/explora', 'numero-personal'),
          mapItem('Madurez', calculateMaturity(name, birthDate), '/significado-numero-la-madurez')
        ]
      },
      {
        title: 'Tu nombre',
        items: [
          mapItem('Expresión', expression?.expression, '/significado-de-tu-nombre'),
          mapItem('Alma', expression?.soul, '/significado-numero-del-alma', 'alma'),
          mapItem('Personalidad', expression?.personality, '/significado-numero-de-expresion')
        ]
      },
      {
        title: `Tu momento (${hoy.getUTCFullYear()})`,
        items: [
          mapItem(
            'Año personal',
            person.calcPersonalYear(hoy),
            '/ano-personal',
            'ano-personal'
          ),
          mapItem('Mes personal', person.calcPersonalMonth(hoy, hoy), '/mespersonal', 'mes-personal'),
          mapItem('Día personal', person.calcPersonalDay(hoy), '/dia-personal', 'dia-personal')
        ]
      }
    ]

    return { name: name.split(' ')[0] ?? name, birthDate, groups }
  } catch {
    return null
  }
}

function MapTile({ item }: { item: MapItem }) {
  const Icon = getToolIcon(item.iconHref)
  const meaning = typeof item.value === 'number' ? getMeaning(item.value).title : ''

  return (
    <Link
      href={item.href as Route}
      className="group flex flex-col items-center rounded-[1.5rem] border border-border/80 bg-card p-5 text-center shadow-panel transition hover:-translate-y-1 hover:shadow-glow"
    >
      <div className="relative">
        <span
          className="absolute -inset-1.5 rounded-full bg-gradient-brand opacity-25 blur-lg transition group-hover:opacity-45"
          aria-hidden
        />
        <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand font-display text-3xl font-semibold text-white shadow-glow">
          <CountUp value={item.value} />
        </span>
      </div>
      <p className="mt-3 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-foreground group-hover:text-primary">
        <Icon size={15} strokeWidth={1.75} aria-hidden /> {item.label}
      </p>
      {meaning ? <p className="text-xs text-foreground/55">{meaning}</p> : null}
    </Link>
  )
}

export function MapaNumerologico() {
  useCalculatorView('numerological-map')
  const [fullName, setFullName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [data, setData] = useState<MapData | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)
  const [origin, setOrigin] = useState('')
  const defaults = useUserDefaults()

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  useEffect(() => {
    if (!fullName && defaults.fullName) setFullName(defaults.fullName)
    if (!birthDate && defaults.birthDate) setBirthDate(defaults.birthDate)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaults.fullName, defaults.birthDate])

  function handleSubmit(formData: FormData) {
    const name = String(formData.get('fullName') ?? '')
    const date = String(formData.get('birthDate') ?? '')
    void trackCalculatorSubmit('numerological-map', { birthDate: date, fullName: name })
    startTransition(() => {
      setData(buildMap(name, date))
      setSubmitted(true)
      setSaved(false)
    })
  }

  function handleSave() {
    if (!data) return
    data.groups.forEach((group) => {
      group.items.forEach((item) => {
        if (typeof item.value === 'number') {
          addSavedResult({ label: item.label, value: String(item.value) })
        }
      })
    })
    setSaved(true)
  }

  const flatValues = data
    ? data.groups.flatMap((group) =>
        group.items.map((item) => (typeof item.value === 'number' ? String(item.value) : '?'))
      )
    : []
  const imageUrl =
    data && origin
      ? `${origin}/mapa-imagen?name=${encodeURIComponent(data.name)}&n=${encodeURIComponent(flatValues.join(','))}`
      : ''
  const shareText = 'Mira mi mapa numerológico ✨'

  function handleShare() {
    if (!imageUrl) return
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title: 'Mi Mapa Numerológico', text: shareText, url: imageUrl }).catch(() => {})
    } else {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${shareText} ${imageUrl}`)}`,
        '_blank',
        'noopener,noreferrer'
      )
    }
  }

  return (
    <div className="rounded-[2rem] border border-border/70 bg-card p-6 shadow-panel sm:p-8">
      <form action={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-foreground/80">
          Nombre completo
          <Input
            name="fullName"
            type="text"
            required
            placeholder="Tu nombre completo"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="mt-2"
          />
        </label>
        <label className="text-sm font-medium text-foreground/80">
          Fecha de nacimiento
          <Input
            name="birthDate"
            type="date"
            required
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
            className="mt-2"
          />
        </label>
        <div className="sm:col-span-2">
          <Button type="submit">Ver mi mapa</Button>
        </div>
      </form>

      {submitted && data ? (
        <div className="animate-result-pop relative mt-8 overflow-hidden rounded-[1.75rem] bg-[hsl(var(--secondary)/0.18)] p-6">
          <SparkleField className="text-primary" />
          <div className="relative">
            <p className="font-display text-xl font-semibold text-primary" data-clarity-mask="true">
              El mapa de {data.name}
            </p>
            <p className="mt-1 text-sm text-foreground/70">
              Estos son tus números principales. Toca cualquiera para conocerlo a fondo.
            </p>

            {data.groups.map((group) => (
              <div key={group.title} className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/55">
                  {group.title}
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {group.items.map((item) => (
                    <MapTile key={item.label} item={item} />
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-8">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/55">
                Tu pináculo
              </h3>
              <div className="mx-auto mt-3 max-w-md">
                <PinnacleDiagram birthDate={data.birthDate} />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSave}
                disabled={saved}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95 disabled:opacity-70"
              >
                {saved ? 'Guardado en Mi carta ✓' : 'Guardar mi mapa'}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary-soft"
              >
                <Share2 size={16} aria-hidden /> Compartir mi mapa
              </button>

              {imageUrl ? (
                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${imageUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Compartir en WhatsApp"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-brand text-white transition hover:opacity-90"
                  >
                    <WhatsappIcon width={16} height={16} />
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(imageUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Compartir en Facebook"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-brand text-white transition hover:opacity-90"
                  >
                    <FacebookIcon width={16} height={16} />
                  </a>
                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent(imageUrl)}&text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Compartir en Telegram"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-brand text-white transition hover:opacity-90"
                  >
                    <TelegramIcon width={16} height={16} />
                  </a>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : submitted ? (
        <p className="mt-4 text-sm text-foreground/60">
          Revisa los datos ingresados para generar tu mapa.
        </p>
      ) : (
        <p className="mt-4 text-sm text-foreground/60">
          Ingresa tu nombre completo y tu fecha de nacimiento para ver tu mapa numerológico
          completo.
        </p>
      )}
    </div>
  )
}
