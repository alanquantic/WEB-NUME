import { ArrowRight } from 'lucide-react'
import type { Metadata, Route } from 'next'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'

import { OutboundLink } from '@/components/analytics/outbound-link'
import { ToolPage } from '@/components/content/tool-page'
import { YoutubeVideo } from '@/components/content/youtube-video'
import { YoutubeIcon } from '@/components/ui/icons'
import anoUniversal from '@/public/images/anexos-agenda/ano-universal-11-2027.png'
import binomios from '@/public/images/anexos-agenda/binomios-energeticos.png'
import caminoDeVida from '@/public/images/anexos-agenda/camino-de-vida.png'
import desafios from '@/public/images/anexos-agenda/desafios-a-superar.png'
import pinaculo from '@/public/images/anexos-agenda/el-pinaculo.png'
import numeroDelAlma from '@/public/images/anexos-agenda/numero-del-alma.png'
import vibracionesDelTiempo from '@/public/images/anexos-agenda/vibraciones-del-tiempo.png'
import conocePoster from '@/public/images/video-conoce-agenda-2027.webp'
import tallerPoster from '@/public/images/video-taller-agenda-2027.webp'

const TITLE = 'Planeador Numerología 2027'
const DESCRIPTION =
  'Videos y guías para aprovechar tu Agenda Numerológica 2027: aprende a leerla, conoce tu Pináculo y descubre las energías del Año 11.'
const PATH = '/anexos-agenda-numerologia'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, type: 'article' }
}

type Video = {
  id: string
  url: string
  etiqueta: string
  titulo: string
  poster: StaticImageData
}

const VIDEOS: Video[] = [
  {
    id: 'a7dZfkturU0',
    url: 'https://www.youtube.com/live/a7dZfkturU0',
    etiqueta: 'Taller',
    titulo: 'Agenda Numerológica 2027: Aprende a leer y planear tu Año 11',
    poster: tallerPoster
  },
  {
    id: '6dBYCULDugM',
    url: 'https://youtu.be/6dBYCULDugM',
    etiqueta: 'Conoce la agenda',
    titulo: '2027, Año 11: Cuando el Universo cambia tus planes',
    poster: conocePoster
  }
]

type Guia = {
  titulo: string
  texto: string
  href: string
  accion: string
  imagen: StaticImageData
}

const SECCIONES: { id: string; titulo: string; descripcion: string; guias: Guia[] }[] = [
  {
    id: 'mapa-personal',
    titulo: 'Tu mapa personal',
    descripcion: 'Lo que dicen de ti tu fecha de nacimiento y tu nombre.',
    guias: [
      {
        titulo: 'El Pináculo',
        texto:
          'Tu Pináculo personal es el mapa donde podrás descifrar todo el rompecabezas del camino hacia tu destino. Nunca cambiará: será el mismo para toda tu vida, ya que se calcula con tu fecha de nacimiento.',
        href: '/pinaculo',
        accion: 'Calcular mi Pináculo',
        imagen: pinaculo
      },
      {
        titulo: 'Las 4 Etapas de Vida',
        texto:
          'El viaje del alma a través de tu fecha de nacimiento determina las 4 grandes lecciones que tendrás que conquistar a lo largo de tu vida para lograr tu propósito o misión.',
        href: '/mi-camino-de-vida',
        accion: 'Ver mi Camino de Vida',
        imagen: caminoDeVida
      },
      {
        titulo: 'Desafíos a superar',
        texto:
          'La parte inferior del Pináculo establece los retos que tendrás que superar para tu evolución. Sus números te alertan acerca de tus áreas de oportunidad y tus puntos débiles.',
        href: '/el-pinaculo-y-tus-desafios-a-superar',
        accion: 'Conocer mis desafíos',
        imagen: desafios
      },
      {
        titulo: 'Número del Alma',
        texto:
          '¿Qué es lo que tu alma vino a hacer al mundo en esta encarnación? ¿Cuál es tu propósito de vida? La respuesta está en la suma de las vocales de tu nombre completo.',
        href: '/significado-numero-del-alma',
        accion: 'Descubrir mi Número del Alma',
        imagen: numeroDelAlma
      }
    ]
  },
  {
    id: 'energias-del-tiempo',
    titulo: 'Las energías del tiempo',
    descripcion: 'Para interpretar los números que encontrarás en tu agenda.',
    guias: [
      {
        titulo: 'Proyecciones del Año 2027',
        texto:
          'Hay años que nos impulsan a actuar y otros que nos invitan a mirar más allá de lo evidente. 2027, Año Universal 11, nos propone despertar a una forma diferente de comprender la vida.',
        href: '/2027-ano-universal-11',
        accion: 'Leer sobre el Año 11',
        imagen: anoUniversal
      },
      {
        titulo: 'Energías de Tiempo',
        texto:
          'La Numerología divide el tiempo en distintos períodos e intervalos, en los cuales se generan vibraciones energéticas que influyen en nuestro desarrollo personal y crecimiento espiritual.',
        href: '/la-brujula-numerologica',
        accion: 'Ver significados',
        imagen: vibracionesDelTiempo
      },
      {
        titulo: 'Binomios Energéticos',
        texto:
          'Es la combinación de dos energías numéricas en vibración de tiempo que se fusionan para darnos información más específica acerca de un tema.',
        href: '/binomios-numerologicos',
        accion: 'Consultar los binomios',
        imagen: binomios
      }
    ]
  }
]

export default function AnexosAgendaPage() {
  return (
    <ToolPage
      wide
      title={TITLE}
      description="Todo lo que necesitas para aprovechar tu Agenda Numerológica 2027: empieza por los videos y profundiza en cada tema con las guías."
      breadcrumbs={[{ name: 'Inicio', path: '/' }, { name: TITLE }]}
    >
      <div className="space-y-14">
        <section aria-labelledby="videos">
          <h2 id="videos" className="font-display text-2xl font-semibold text-primary sm:text-3xl">
            Aprende a usar tu agenda
          </h2>
          <p className="mt-2 text-base leading-7 text-foreground/72">
            Dos videos para conocerla y planear tu Año 11.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {VIDEOS.map((video) => (
              <article
                key={video.id}
                className="flex flex-col overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-panel"
              >
                <YoutubeVideo
                  videoId={video.id}
                  title={video.titulo}
                  poster={video.poster}
                  sizes="(min-width: 1024px) 476px, (min-width: 768px) 50vw, 100vw"
                  priority
                />
                <div className="flex flex-1 flex-col items-start p-6">
                  <p className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                    {video.etiqueta}
                  </p>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug">{video.titulo}</h3>
                  <div className="mt-auto pt-4">
                    <OutboundLink
                      href={video.url}
                      aria-label={`Ver en YouTube: ${video.titulo} (abre en una pestaña nueva)`}
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      <YoutubeIcon aria-hidden className="h-5 w-5" />
                      Ver en YouTube
                    </OutboundLink>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {SECCIONES.map((seccion) => (
          <section key={seccion.id} aria-labelledby={seccion.id}>
            <h2 id={seccion.id} className="font-display text-2xl font-semibold text-primary sm:text-3xl">
              {seccion.titulo}
            </h2>
            <p className="mt-2 text-base leading-7 text-foreground/72">{seccion.descripcion}</p>
            <div
              className={`mt-6 grid gap-6 sm:grid-cols-2 ${seccion.guias.length === 3 ? 'lg:grid-cols-3' : ''}`}
            >
              {seccion.guias.map((guia) => (
                <GuiaCard key={guia.href} guia={guia} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </ToolPage>
  )
}

// Toda la tarjeta es clicable: el enlace del botón se extiende con after:inset-0.
function GuiaCard({ guia }: { guia: Guia }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-panel transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow motion-reduce:transform-none">
      <div className="overflow-hidden">
        <Image
          src={guia.imagen}
          alt=""
          sizes="(min-width: 1024px) 476px, (min-width: 640px) 50vw, 100vw"
          className="aspect-[5/3] w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-semibold text-primary">{guia.titulo}</h3>
        <p className="mt-2 text-sm leading-7 text-foreground/72">{guia.texto}</p>
        <div className="mt-auto pt-5">
          <Link
            href={guia.href as Route}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-brand px-5 py-2 text-sm font-semibold text-white shadow-glow transition after:absolute after:inset-0 after:rounded-[2rem] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-4 focus-visible:after:-outline-offset-4 focus-visible:after:outline-primary dark:text-background"
          >
            {guia.accion}
            <ArrowRight size={16} aria-hidden className="shrink-0 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  )
}
