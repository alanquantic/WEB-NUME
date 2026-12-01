'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import type { Route } from 'next'

import { personalPagePath, type PersonalCategoriaKey } from '@/lib/personales/routes'

import { ArrowRight, Sparkles } from 'lucide-react'

import { ScrollReveal } from '@/components/ui/scroll-reveal'
import { SparkleField } from '@/components/ui/sparkle-field'
import Person from '@/resources/person'
import Pinnacle from '@/resources/pinnacle'
import { useNumerologyMapStore } from '@/stores/numerology-map-store'
import { useUserDefaults } from '@/stores/user-defaults'
import { hoyParaCalculo } from '@/lib/hoy'
import { inicioDeAnio } from '@/lib/personales/anio'

type ResultCard = {
  id: 'personal-number' | 'soul-number' | 'personal-year'
  heading: string
  subtitle: string
  tone: 'essence' | 'mission' | 'year'
  category: PersonalCategoriaKey
  fallback: string
}

type FormState = {
  fullName: string
  birthDate: string
}

type PinnacleLetter =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'W'

type CalculationResult = {
  personalNumber: number | string
  soulNumber: number | string
  personalYear: number | string
  personalDay: number | string
  personalWeek: number | string
  personalMonth: number | string
  pinnacleValues: Partial<Record<PinnacleLetter, number | string>>
}

const RESULT_CARDS: readonly ResultCard[] = [
  {
    id: 'personal-number',
    heading: 'Mi esencia',
    subtitle: 'Número Personal',
    category: 'numero-personal',
    fallback: '/mi-camino-de-vida',
    tone: 'essence'
  },
  {
    id: 'soul-number',
    heading: 'Mi misión',
    subtitle: 'Número del Alma',
    category: 'alma',
    fallback: '/significado-numero-del-alma',
    tone: 'mission'
  },
  {
    id: 'personal-year',
    // El año en curso se añade al mostrarla (el número se calcula para ese año).
    heading: 'Mi año',
    subtitle: 'Año Personal',
    category: 'ano-personal',
    fallback: '/ano-personal',
    tone: 'year'
  }
] as const

const CARD_STYLES: Record<ResultCard['tone'], string> = {
  essence:
    "border border-border/70 bg-[url('/images/numerology-card-essence.webp')] bg-[hsl(var(--primary-soft))] text-primary shadow-[0_22px_55px_hsl(var(--primary)/0.08)] dark:bg-[url('/images/numerology-card-essence-dark.webp')] dark:bg-[hsl(var(--primary-soft)/0.7)] dark:bg-cover sm:dark:bg-contain",
  mission:
    "bg-[url('/images/numerology-card-mission.webp')] bg-[hsl(var(--primary))] text-white shadow-[0_24px_60px_hsl(var(--primary)/0.18)] dark:bg-[url('/images/numerology-card-mission-dark.webp')] dark:bg-[hsl(var(--primary)/0.55)]",
  year:
    "border border-[hsl(var(--accent)/0.14)] bg-[url('/images/numerology-card-year.webp')] text-[hsl(var(--accent))] shadow-[0_22px_55px_hsl(var(--accent)/0.14)] dark:bg-[url('/images/numerology-card-year-dark.webp')] dark:bg-[hsl(226_45%_10%/0.82)] dark:bg-cover sm:dark:bg-contain"
}

const ENERGY_CARD_TONES = {
  'Día': 'text-[hsl(var(--royal-blue))]',
  Semana: 'text-white',
  Mes: 'text-[hsl(var(--fuchsia))]'
} as const

type EnergyLabel = keyof typeof ENERGY_CARD_TONES

const PINNACLE_POSITIONS: Record<PinnacleLetter, string> = {
  A: 'left-[10.2%] top-[42%]',
  B: 'left-[37.7%] top-[42%]',
  C: 'left-[65.7%] top-[42%]',
  D: 'left-[93%] top-[42%]',
  E: 'left-[24.5%] top-[30%]',
  F: 'left-[51.8%] top-[30%]',
  G: 'left-[37.9%] top-[17%]',
  H: 'left-[38.1%] top-[4%]',
  I: 'left-[38.2%] top-[29%]',
  J: 'left-[74%] top-[24%]',
  K: 'left-[24%] top-[56.5%]',
  L: 'left-[52.8%] top-[56.5%]',
  M: 'left-[38.2%] top-[67.5%]',
  N: 'left-[38.2%] top-[79.5%]',
  O: 'left-[38.2%] top-[56.5%]',
  P: 'left-[14.8%] top-[79.8%]',
  Q: 'left-[24.5%] top-[91.4%]',
  R: 'left-[38.2%] top-[91.4%]',
  S: 'left-[52.5%] top-[91.4%]',
  W: 'left-[6%] top-[67.9%]'
}

const PINNACLE_TOOLTIPS: Record<PinnacleLetter, { title: string; description: string }> = {
  A: { title: 'Número de Karma', description: 'La tarea pendiente que vienes a transformar.' },
  B: { title: 'Número Personal', description: 'Tu identidad esencial y forma natural de actuar.' },
  C: { title: 'Vida Pasada', description: 'La experiencia que traes como aprendizaje previo.' },
  D: { title: 'Personalidad', description: 'La imagen que proyectas y cómo te perciben.' },
  E: { title: 'Primera Etapa', description: 'La energía que guía tu aprendizaje inicial.' },
  F: { title: 'Segunda Etapa', description: 'La vibración de tu etapa de desarrollo.' },
  G: { title: 'Tercera Etapa', description: 'La energía de madurez y consolidación.' },
  H: { title: 'Destino', description: 'La realización hacia la que dirige tu camino.' },
  I: { title: 'Subconsciente', description: 'Tu recurso interno para avanzar hacia el destino.' },
  J: { title: 'Inconsciente', description: 'El espejo que se activa en tus relaciones.' },
  K: { title: 'Primer Reto', description: 'El desafío principal de tu primera etapa.' },
  L: { title: 'Segundo Reto', description: 'El aprendizaje a conquistar en tu desarrollo.' },
  M: { title: 'Tercer Reto', description: 'El reto que acompaña tu etapa de madurez.' },
  N: { title: 'Cuarto Reto', description: 'El desafío final para alcanzar tu realización.' },
  O: { title: 'Inconsciente Negativo', description: 'El patrón automático que necesitas reconocer.' },
  P: { title: 'Número de Sombra', description: 'La energía que ocultas o expresas sin equilibrio.' },
  Q: { title: 'Ser Inferior Heredado', description: 'El patrón recibido de tu sistema familiar.' },
  R: { title: 'Ser Inferior Consciente', description: 'La conducta que ya puedes observar y transformar.' },
  S: { title: 'Ser Inferior Latente', description: 'El aspecto interno que emerge bajo presión.' },
  W: { title: 'Triplicidad', description: 'Una energía repetida con influencia especial.' }
}

const TOOLTIP_BELOW = new Set<PinnacleLetter>(['H', 'G', 'E', 'F', 'I', 'J'])
const TOOLTIP_LEFT_EDGE = new Set<PinnacleLetter>(['A', 'W'])
const TOOLTIP_RIGHT_EDGE = new Set<PinnacleLetter>(['D'])

const INITIAL_RESULTS: CalculationResult = {
  personalNumber: '?',
  soulNumber: '?',
  personalYear: '?',
  personalDay: '?',
  personalWeek: '?',
  personalMonth: '?',
  pinnacleValues: {}
}

function sanitizeName(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()
}

function splitFullName(fullName: string): { name: string; lastName: string } {
  const normalizedName = sanitizeName(fullName)
  const [name = '', ...rest] = normalizedName.split(' ')

  return {
    name,
    lastName: rest.join(' ')
  }
}

function parseDateInput(value: string): Date {
  const [year, month, day] = value.split('-').map((part) => parseInt(part, 10))
  return new Date(Date.UTC(year, month - 1, day, 12))
}

function formatPinnacleDate(date: Date): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function normalizeValue(value: number | string | false | null | undefined): number | string {
  if (value === false || value === null || value === undefined || value === '') {
    return '?'
  }

  return value
}

function buildCalculationResult(formState: FormState): CalculationResult {
  const birthDate = parseDateInput(formState.birthDate)
  const { name, lastName } = splitFullName(formState.fullName)
  const person = new Person({
    name,
    lastName,
    birthDate
  })

  const currentYearDate = inicioDeAnio(new Date().getFullYear())
  const hoy = hoyParaCalculo()
  const pinnacle = new Pinnacle(formatPinnacleDate(birthDate))

  return {
    personalNumber: normalizeValue(person.calcPersonalNumber()),
    soulNumber: normalizeValue(person.calcSoulNumber()),
    personalYear: normalizeValue(person.calcPersonalYear(currentYearDate)),
    personalDay: normalizeValue(person.calcPersonalDay(hoy)),
    personalWeek: normalizeValue(person.calcPersonalWeek(hoy)),
    personalMonth: normalizeValue(person.calcPersonalMonth(hoy, hoy)),
    pinnacleValues: {
      A: normalizeValue(pinnacle.calcKarma()),
      B: normalizeValue(pinnacle.calcPersonalNumber()),
      C: normalizeValue(pinnacle.calcPastLife()),
      D: normalizeValue(pinnacle.getDCheck()),
      E: normalizeValue(pinnacle.calcLifeCycle(1)),
      F: normalizeValue(pinnacle.calcLifeCycle(2)),
      G: normalizeValue(pinnacle.calcLifeCycle(3)),
      H: normalizeValue(pinnacle.getHCheck()),
      I: normalizeValue(pinnacle.calcUnconsciousNumber()),
      J: normalizeValue(pinnacle.calcSubconsciousNumber()),
      K: normalizeValue(pinnacle.calcFirstGoal()),
      L: normalizeValue(pinnacle.calcSecGoal()),
      M: normalizeValue(pinnacle.calcThiGoal()),
      N: normalizeValue(pinnacle.calcFourGoal()),
      O: normalizeValue(pinnacle.calcNegativeUnconsciousNumber()),
      P: normalizeValue(pinnacle.calcShadeNumber()),
      Q: normalizeValue(pinnacle.calcFamilysLowerSelfNumber()),
      R: normalizeValue(pinnacle.calcConsciousLowerSelfNumber()),
      S: normalizeValue(pinnacle.calcLatentLowerSelfNumber()),
      W: normalizeValue(pinnacle.calcW())
    }
  }
}

export function NumerologyMapSection() {
  // Formulario y snapshot calculado persistidos en sessionStorage: los datos
  // se conservan al navegar entre páginas durante la sesión.
  const fullName = useNumerologyMapStore((state) => state.fullName)
  const birthDate = useNumerologyMapStore((state) => state.birthDate)
  const calculated = useNumerologyMapStore((state) => state.calculated)
  const setField = useNumerologyMapStore((state) => state.setField)
  const saveCalculation = useNumerologyMapStore((state) => state.calculate)
  const clearStore = useNumerologyMapStore((state) => state.clear)

  const [results, setResults] = useState(INITIAL_RESULTS)
  const [currentDate, setCurrentDate] = useState<Date | null>(null)
  const [isCalculated, setIsCalculated] = useState(false)
  const [activePinnacleTooltip, setActivePinnacleTooltip] = useState<PinnacleLetter | null>(null)
  const [isPending, startTransition] = useTransition()
  const defaults = useUserDefaults()

  const formState: FormState = { fullName, birthDate }

  const isFormComplete = fullName.trim().length > 0 && birthDate.trim().length > 0

  useEffect(() => {
    setCurrentDate(new Date())
    const timer = window.setInterval(() => setCurrentDate(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!fullName && defaults.fullName) setField('fullName', defaults.fullName)
    if (!birthDate && defaults.birthDate) setField('birthDate', defaults.birthDate)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaults.fullName, defaults.birthDate])

  // Deriva los resultados del snapshot persistido: cubre el click en
  // "Calcular" y la rehidratación al volver a la página con datos de sesión.
  useEffect(() => {
    if (calculated) {
      startTransition(() => {
        setResults(buildCalculationResult(calculated))
        setIsCalculated(true)
      })
    } else {
      setResults(INITIAL_RESULTS)
      setIsCalculated(false)
    }
  }, [calculated])

  const handleInputChange = (field: keyof FormState, value: string) => {
    setField(field, value)
  }

  const handleReset = () => {
    clearStore()
  }

  const handleCalculate = () => {
    if (!isFormComplete) {
      return
    }

    saveCalculation()
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pb-6 pt-10 sm:px-6">
      <ScrollReveal className="relative mx-auto max-w-3xl text-center">
        <SparkleField className="text-primary" />
        <span className="relative inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <Sparkles size={14} aria-hidden /> Tu mapa numerológico, gratis
        </span>
        <h1 className="relative mt-4 font-display text-2xl font-semibold leading-tight text-balance sm:text-3xl md:text-5xl">
          <span className="text-gradient-brand">Comienza a conocerte</span> a través de
          Numerología Cotidiana
        </h1>
        <p className="relative mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Ingresa tu nombre y fecha de nacimiento para descubrir tus principales números de energía
          y lo que revelan sobre ti.
        </p>
      </ScrollReveal>

      <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_1.5fr_1.02fr]">
        <ScrollReveal delay={70} className="h-full">
          <div
            data-calculator-slot="mapa-form"
            className="flex h-full min-h-[27rem] flex-col overflow-hidden rounded-[2rem] border border-border/70 bg-[url('/images/numerology-card-map.webp')] bg-cover bg-center p-5 text-primary shadow-[0_24px_60px_hsl(var(--foreground)/0.12)] backdrop-blur dark:bg-[url('/images/numerology-card-map-dark.webp')] dark:bg-[hsl(var(--foreground)/0.32)] dark:text-white sm:min-h-[31rem] sm:p-6"
          >
            <h2 className="font-display text-[1.45rem] font-semibold uppercase tracking-[0.03em] text-primary dark:text-white sm:text-[1.7rem]">
              Mi Mapa <span className="block">Numerológico</span>
            </h2>
            <div className="mt-6 flex flex-1 flex-col justify-center gap-5">
              <div>
                <label htmlFor="map-full-name" className="text-sm font-medium text-primary/90 dark:text-white/86">
                  Nombre Completo
                </label>
                <input
                  id="map-full-name"
                  type="text"
                  value={formState.fullName}
                  onChange={(event) => handleInputChange('fullName', event.target.value)}
                  placeholder="Tu nombre completo"
                  className="mt-2 h-11 w-full rounded-2xl border border-white/30 bg-white/92 px-4 text-sm text-[hsl(263_35%_18%)] placeholder:text-[hsl(255_10%_48%)] outline-none transition focus:border-white/70 focus:bg-white"
                />
              </div>
              <div className="space-y-5">
                <div>
                  <label htmlFor="map-birth-date" className="text-sm font-medium text-primary/90 dark:text-white/86">
                    Fecha de Nacimiento
                  </label>
                  <input
                    id="map-birth-date"
                    type="date"
                    value={formState.birthDate}
                    onChange={(event) => handleInputChange('birthDate', event.target.value)}
                    className="mt-2 h-11 w-full rounded-2xl border border-white/30 bg-white/92 px-4 text-sm text-[hsl(263_35%_18%)] placeholder:text-[hsl(255_10%_48%)] outline-none transition focus:border-white/70 focus:bg-white sm:text-[16px]"
                  />
                </div>
                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCalculate}
                    disabled={!isFormComplete || isPending}
                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-gradient-brand px-5 text-sm font-semibold text-white shadow-[0_14px_30px_hsl(var(--primary)/0.24)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:scale-100 sm:flex-1"
                  >
                    {isPending ? 'Calculando...' : 'Calcular'}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-white/55 px-6 text-sm font-semibold text-primary transition hover:bg-white/75 dark:border-white/34 dark:bg-white/10 dark:text-white/84 dark:hover:bg-white/16"
                  >
                    Borrar
                  </button>
                </div>
                {isCalculated && calculated ? (
                  <a
                    href={`/mi-mapa-numerologico?nombre=${encodeURIComponent(calculated.fullName)}&nacimiento=${encodeURIComponent(calculated.birthDate)}`}
                    className="animate-result-pop inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[hsl(var(--accent))] px-5 text-[0.95rem] font-bold uppercase tracking-[0.04em] text-[hsl(263_35%_16%)] shadow-[0_0_0_3px_hsl(var(--accent)/0.28),0_16px_38px_hsl(var(--accent)/0.45)] transition hover:scale-[1.03] hover:bg-[hsl(var(--accent)/0.9)]"
                  >
                    <Sparkles size={18} aria-hidden /> Quiero saber más
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div data-calculator-slot="mapa-resultados" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {RESULT_CARDS.map((card, index) => {
            const value =
              card.id === 'personal-number'
                ? results.personalNumber
                : card.id === 'soul-number'
                  ? results.soulNumber
                  : results.personalYear

            return (
              <ScrollReveal key={card.id} delay={120 + index * 80}>
                <article
                  data-result={card.id}
                  className={`group flex h-full min-h-[13rem] flex-col items-center justify-center rounded-[2rem] bg-cover bg-center bg-no-repeat px-5 py-6 text-center transition hover:-translate-y-1 sm:min-h-[15rem] sm:px-6 sm:py-7 ${CARD_STYLES[card.tone]}`}
                >
                  <h3
                    className={`font-display text-[0.98rem] font-semibold uppercase tracking-[0.03em] sm:text-[1.05rem] ${
                      card.tone === 'mission' ? 'text-white' : ''
                    }`}
                  >
                    {/* El año se añade ya en el navegador (currentDate es null en el
                        servidor): el servidor corre en UTC y en Nochevieja su año
                        no coincide con el del visitante. */}
                    {card.id === 'personal-year' && currentDate
                      ? `${card.heading} ${currentDate.getFullYear()}`
                      : card.heading}
                  </h3>
                  <p
                    className={`mt-1 text-[0.95rem] ${
                      card.tone === 'mission' ? 'text-white/82' : 'opacity-82'
                    }`}
                  >
                    {card.subtitle}
                  </p>
                  <span className="mt-5 font-display text-5xl font-semibold leading-none sm:mt-6 sm:text-6xl">
                    {value}
                  </span>
                  {isCalculated ? (
                    <Link
                      href={(personalPagePath(card.category, value) ?? card.fallback) as Route}
                      aria-label={`Ver más sobre ${card.subtitle}: ${value}`}
                      className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[hsl(var(--accent))] px-5 py-2 text-sm font-bold text-[#693061] shadow-md transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                      Ver más <ArrowRight size={16} aria-hidden />
                    </Link>
                  ) : null}
                </article>
              </ScrollReveal>
            )
          })}

          <ScrollReveal delay={360}>
            <article
              data-result="energia-hoy"
              className="group flex h-full min-h-[13rem] flex-col rounded-[2rem] bg-[url('/images/numerology-card-energy-today.webp')] bg-cover bg-center px-5 py-6 text-[hsl(263_35%_18%)] shadow-[0_24px_60px_hsl(var(--accent)/0.18)] transition hover:-translate-y-1 dark:bg-[url('/images/numerology-card-energy-today-dark.webp')] dark:bg-[hsl(var(--royal-blue)/0.58)] dark:text-white dark:shadow-[0_24px_60px_hsl(var(--royal-blue)/0.16)] sm:min-h-[15rem] sm:px-6 sm:py-7"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h3 className="font-display text-[1.2rem] font-semibold uppercase tracking-[0.03em] sm:text-[1.55rem]">
                  Mi energía de hoy
                </h3>
                {currentDate ? (
                    <time
                      dateTime={currentDate.toISOString()}
                      className="rounded-full bg-white/40 px-3 py-1 text-xs font-medium dark:bg-white/10"
                    >
                      {new Intl.DateTimeFormat('es-MX', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        timeZone: 'America/Mexico_City'
                      }).format(currentDate)}
                    </time>
                ) : null}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center sm:mt-6 sm:gap-3">
                {([
                  { label: 'Día', value: results.personalDay, category: 'dia-personal', fallback: '/dia-personal' },
                  { label: 'Semana', value: results.personalWeek, category: 'semana', fallback: '/semana-personal-ok' },
                  { label: 'Mes', value: results.personalMonth, category: 'mes-personal', fallback: '/mespersonal' }
                ] as Array<{
                  label: EnergyLabel
                  value: number | string
                  category: PersonalCategoriaKey
                  fallback: string
                }>).map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col justify-center rounded-2xl bg-white/38 px-2 py-3 backdrop-blur-sm dark:bg-white/8"
                  >
                    <span
                      className={`block font-display text-3xl font-semibold leading-none sm:text-4xl ${ENERGY_CARD_TONES[item.label]}`}
                    >
                      {item.value}
                    </span>
                    <span className="mt-2 block text-[0.56rem] font-semibold uppercase tracking-[0.04em] text-[hsl(263_35%_18%)]/72 dark:text-white/72 sm:text-[0.6rem] sm:tracking-[0.06em]">
                      {item.label}
                    </span>
                    {isCalculated ? (
                      <Link
                        href={(personalPagePath(item.category, item.value) ?? item.fallback) as Route}
                        aria-label={`Ver más sobre tu ${item.label.toLowerCase()} personal: ${item.value}`}
                        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-[hsl(var(--accent))] px-2 py-2 text-xs font-bold text-[#693061] shadow-md transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                      >
                        Ver más
                      </Link>
                    ) : null}
                  </div>
                ))}
              </div>
            </article>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={180}>
          <div
            data-calculator-slot="mapa-pinaculo"
            className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-border/70 bg-white p-5 text-center shadow-[0_22px_55px_hsl(var(--primary)/0.1)] sm:p-6"
          >
            <div className="relative">
              <span className="inline-flex rounded-full border border-[#693061]/15 bg-[#693061]/5 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-[#693061]">
                Tu mapa de vida
              </span>
              <h3 className="mt-3 font-display text-[1.4rem] font-semibold uppercase tracking-[0.03em] text-[#693061] sm:text-[1.7rem]">
                Mi Pináculo
              </h3>
              <p className="mt-1 text-sm leading-5 text-[hsl(var(--gray))]">
                Identidad, ciclos y retos en un solo mapa
              </p>
            </div>
            <p className="mt-5 rounded-2xl bg-primary/10 px-4 py-3 text-center text-sm font-bold leading-relaxed text-primary">
              Toca o pasa el cursor sobre cada número para conocer su significado.
            </p>
            <div className="mt-3 rounded-[1.65rem] border border-border/60 bg-[hsl(var(--primary-soft)/0.45)] p-3 shadow-[0_16px_38px_hsl(var(--primary)/0.09)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_22px_46px_hsl(var(--primary)/0.14)]">
              <div className="relative rounded-[1.35rem] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isCalculated ? '/images/pinnacle.png' : '/images/pinnacle-pre.webp'}
                  alt="Vista del pináculo"
                  className="block h-auto w-full rounded-[1.35rem] object-contain object-center"
                />
                <div className="absolute inset-0 isolate">
                    {(
                      Object.entries(PINNACLE_POSITIONS) as Array<[PinnacleLetter, string]>
                    ).map(([letter, positionClassName]) => {
                      const tooltip = PINNACLE_TOOLTIPS[letter]
                      const tooltipBelow = TOOLTIP_BELOW.has(letter)
                      const tooltipIsActive = activePinnacleTooltip === letter
                      const tooltipHorizontalPosition = TOOLTIP_LEFT_EDGE.has(letter)
                        ? 'left-0'
                        : TOOLTIP_RIGHT_EDGE.has(letter)
                          ? 'right-0'
                          : 'left-1/2 -translate-x-1/2'

                      return (
                        <button
                          key={letter}
                          type="button"
                          data-letter={letter}
                          aria-label={`${letter}. ${tooltip.title}: ${tooltip.description}`}
                          aria-describedby={tooltipIsActive ? `pinnacle-tooltip-${letter}` : undefined}
                          onMouseEnter={() => setActivePinnacleTooltip(letter)}
                          onMouseLeave={() => setActivePinnacleTooltip(null)}
                          onFocus={() => setActivePinnacleTooltip(letter)}
                          onBlur={() => setActivePinnacleTooltip(null)}
                          onClick={() => setActivePinnacleTooltip(letter)}
                          className={`absolute inline-flex h-[1.85rem] w-[1.85rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-display text-[0.55rem] font-semibold leading-none text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-[2.1rem] sm:w-[2.1rem] sm:text-[1.08rem] ${tooltipIsActive ? 'z-20' : 'z-0'} ${positionClassName}`}
                        >
                          {isCalculated ? results.pinnacleValues[letter] ?? '' : (
                            <span className="sr-only">{letter}</span>
                          )}
                          {tooltipIsActive ? (
                            <span
                              id={`pinnacle-tooltip-${letter}`}
                              role="tooltip"
                              className={`pointer-events-none absolute z-30 w-44 rounded-xl bg-[#693061] px-3 py-2 text-left font-sans text-white shadow-[0_12px_30px_rgba(42,30,62,0.24)] ${tooltipHorizontalPosition} ${
                                tooltipBelow ? 'top-[calc(100%+0.5rem)]' : 'bottom-[calc(100%+0.5rem)]'
                              }`}
                            >
                              <strong className="block text-[0.7rem] font-semibold leading-4">
                                {letter}. {tooltip.title}
                              </strong>
                              <span className="mt-0.5 block text-[0.64rem] font-normal leading-4 text-white/78">
                                {tooltip.description}
                              </span>
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2 text-[0.65rem] font-semibold text-[#693061]">
              {[
                ['Identidad', 'bg-[rgb(181,148,176)]'],
                ['Evolución', 'bg-[rgb(172,192,66)]'],
                ['Retos', 'bg-[rgb(209,77,77)]'],
              ].map(([label, color]) => (
                <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1">
                  <span className={`h-2 w-2 rounded-full ${color}`} />
                  {label}
                </span>
              ))}
            </div>
            <Link
              href="/pinaculo"
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_hsl(var(--primary)/0.2)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {isCalculated ? 'Interpretar mi pináculo' : 'Explorar mi pináculo'}
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
