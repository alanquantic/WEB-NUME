'use client'

import Image, { type StaticImageData } from 'next/image'
import { useState } from 'react'

type YoutubeVideoProps = {
  videoId: string
  title: string
  poster: StaticImageData
  sizes?: string
  priority?: boolean
}

// Muestra la portada y carga el reproductor de YouTube solo al pulsarla: la
// página no descarga nada de YouTube (ni sus cookies) hasta que se reproduce.
export function YoutubeVideo({ videoId, title, poster, sizes, priority }: YoutubeVideoProps) {
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="block aspect-video w-full border-0 bg-black"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Reproducir video: ${title}`}
      className="group/video relative block aspect-video w-full overflow-hidden bg-black focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary"
    >
      <Image
        src={poster}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition duration-500 group-hover/video:scale-105 motion-reduce:transition-none"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition group-hover/video:bg-black/25">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff0000] text-white shadow-xl ring-4 ring-white/80 transition group-hover/video:scale-110 motion-reduce:transition-none">
          <svg viewBox="0 0 24 24" aria-hidden className="ml-1 h-8 w-8 fill-current">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
    </button>
  )
}
