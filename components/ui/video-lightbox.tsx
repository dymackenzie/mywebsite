'use client'

import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { useModal } from '@/lib/use-modal'

type Props = {
  /** A YouTube video id, played through YouTube's embed. */
  youtubeId?: string
  /** Or a video file, played as is, large, with sound and controls. */
  src?: string
  title: string
  onClose: () => void
}

export function VideoLightbox({ youtubeId, src, title, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useModal(ref, { Escape: onClose })

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 outline-none"
      onClick={onClose}
    >
      <button
        aria-label="Close video"
        onClick={onClose}
        className="absolute top-4 right-4 text-parchment/60 hover:text-parchment text-3xl leading-none"
      >
        &times;
      </button>
      <div
        className={`relative aspect-video w-full ${
          // a file gets as big as the window allows, height included
          src ? 'max-w-[min(80rem,calc((100dvh-6rem)*16/9))]' : 'max-w-4xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {src ? (
          <video
            src={src}
            controls
            autoPlay
            playsInline
            className="absolute inset-0 h-full w-full rounded-xl bg-ink"
          />
        ) : (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full rounded-xl"
          />
        )}
      </div>
    </div>,
    document.body
  )
}
