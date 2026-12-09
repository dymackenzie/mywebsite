'use client'

import Image from 'next/image'
import { animate, motion, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FadeImage } from '@/components/ui/fade-image'
import { Print } from '@/components/ui/print'
import { useModal } from '@/lib/use-modal'

export type GalleryImage = {
  src: string
  width: number
  height: number
}

const EASE = [0.22, 1, 0.36, 1] as const

// Shared with the lightbox, which shows the tile's copy (already downloaded)
// while the big one loads.
const TILE_SIZES = '(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 410px'

type LightboxProps = {
  images: GalleryImage[]
  index: number
  /** The tile a photo sits in, to grow out of and settle back into. */
  tileAt: (index: number) => Element | undefined
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

function Lightbox({ images, index, tileAt, onClose, onPrev, onNext }: LightboxProps) {
  const reduce = useReducedMotion()
  const img = images[index]
  const ref = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const closing = useRef(false)

  // The photos either side load quietly behind the open one, so the arrows
  // never wait on the network.
  const around = [index - 1, index + 1].map(
    (i) => images[(i + images.length) % images.length]
  )
  const neighbours = around.filter((n, i) => n !== img && around.indexOf(n) === i)

  // How to move and scale the open photo so it sits exactly over a tile. The
  // photo is always centred and offsetWidth ignores transforms, so this holds
  // even halfway through an animation.
  const overTile = (tile: Element) => {
    const t = tile.getBoundingClientRect()
    const stage = ref.current!.getBoundingClientRect()
    return {
      x: t.left + t.width / 2 - (stage.left + stage.width / 2),
      y: t.top + t.height / 2 - (stage.top + stage.height / 2),
      scale: t.width / photo.current!.offsetWidth,
    }
  }

  // Opening: the photo grows out of the tile that was clicked.
  useLayoutEffect(() => {
    const tile = tileAt(index)
    if (reduce || !tile) return
    const from = overTile(tile)
    animate(
      photo.current!,
      { x: [from.x, 0], y: [from.y, 0], scale: [from.scale, 1] },
      { duration: 0.55, ease: EASE }
    )
    animate(veil.current!, { opacity: [0, 1] }, { duration: 0.4 })
    // only on open, the arrows just swap the photo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Closing: it settles back into the tile of whichever photo is open, or
  // fades if that tile is off screen.
  const close = () => {
    if (closing.current) return
    closing.current = true
    const tile = tileAt(index)
    const box = tile?.getBoundingClientRect()
    if (reduce || !tile || !box) return onClose()

    const onScreen = box.bottom > 0 && box.top < window.innerHeight
    animate(veil.current!, { opacity: 0 }, { duration: 0.35 })
    animate(
      photo.current!,
      onScreen ? overTile(tile) : { opacity: 0, scale: 0.96 },
      { duration: 0.45, ease: EASE }
    ).then(onClose)
  }

  useModal(ref, { Escape: close, ArrowLeft: onPrev, ArrowRight: onNext })

  // Sized to the photo's own shape, as big as the window allows. It used to be
  // width: auto, which on a retina screen came out at tile size.
  const frame = {
    aspectRatio: `${img.width} / ${img.height}`,
    width: `min(calc(100vw - 6rem), calc((100dvh - 6rem) * ${img.width / img.height}))`,
  }

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${images.length}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center outline-none"
      onClick={close}
    >
      <div ref={veil} className="absolute inset-0 bg-ink/90" />
      <button
        aria-label="Close"
        onClick={close}
        className="absolute top-4 right-4 z-10 p-2 text-3xl text-parchment/60 hover:text-parchment"
      >
        &times;
      </button>
      <button
        aria-label="Previous"
        onClick={(e) => { e.stopPropagation(); onPrev() }}
        className="absolute left-4 z-10 px-6 py-3 text-4xl text-parchment/60 hover:text-parchment"
      >
        &#8249;
      </button>
      <button
        aria-label="Next"
        onClick={(e) => { e.stopPropagation(); onNext() }}
        className="absolute right-4 z-10 px-6 py-3 text-4xl text-parchment/60 hover:text-parchment"
      >
        &#8250;
      </button>

      <div
        ref={photo}
        className="relative overflow-hidden rounded-lg"
        style={frame}
        onClick={(e) => e.stopPropagation()}
      >
        <Image src={img.src} alt="" fill sizes={TILE_SIZES} className="object-cover" />
        <FadeImage
          src={img.src}
          alt=""
          fill
          sizes="90vw"
          priority
          className="object-cover"
        />
      </div>

      {neighbours.map((n) => (
        <Image
          key={n.src}
          src={n.src}
          alt=""
          width={n.width}
          height={n.height}
          sizes="90vw"
          loading="eager"
          className="hidden"
        />
      ))}
    </div>,
    document.body
  )
}

function shuffle(arr: GalleryImage[]): GalleryImage[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const shouldReduceMotion = useReducedMotion()
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const grid = useRef<HTMLDivElement>(null)

  // Start with the server order (avoids hydration mismatch), then shuffle on
  // the client so the gallery is freshly randomized each visit. The photos only
  // mount once that order is picked: loading them any earlier fetched a
  // screenful for the server order, which the shuffle then pushed off screen.
  const [shuffled, setShuffled] = useState<GalleryImage[] | null>(null)
  useEffect(() => {
    setShuffled(shuffle(images))
  }, [images])
  const ordered = shuffled ?? images

  return (
    <>
      {/* CSS multi-column, not per-column arrays: every tile stays a directly
          keyed child of one parent, so the post-hydration shuffle reorders the
          nodes instead of unmounting them and resetting their entrance. */}
      <div ref={grid} className="columns-2 gap-2 sm:columns-3 sm:gap-3">
        {ordered.map((img, idx) => {
          const aspectRatio = img.width / img.height
          // The top of each column is above the fold; lazy-loading it is what
          // made the grid's LCP wait on the observer.
          const isFirstRow = idx < 3
          return (
            <Print
              key={img.src}
              index={idx}
              className="mb-2 break-inside-avoid rounded-lg sm:mb-3"
            >
              <motion.button
                onClick={() => setLightboxIdx(idx)}
                data-cursor="view"
                aria-label={`Open photo ${idx + 1} of ${ordered.length}`}
                className="group relative block w-full overflow-hidden rounded-lg bg-stone-200/40 ring-1 ring-ink/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-moss-500"
                style={{ aspectRatio: `${aspectRatio}` }}
                transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
                whileHover={
                  shouldReduceMotion
                    ? {}
                    : { scale: 1.025, rotate: 0.4, zIndex: 10 }
                }
              >
                {shuffled && (
                  <FadeImage
                    src={img.src}
                    alt=""
                    fill
                    className="object-cover group-hover:brightness-95"
                    sizes={TILE_SIZES}
                    priority={isFirstRow}
                    loading={isFirstRow ? 'eager' : 'lazy'}
                  />
                )}
              </motion.button>
            </Print>
          )
        })}
      </div>

      {lightboxIdx !== null && (
        <Lightbox
          images={ordered}
          index={lightboxIdx}
          tileAt={(i) => grid.current?.children[i]}
          onClose={() => setLightboxIdx(null)}
          onPrev={() => setLightboxIdx((i) => (i! - 1 + ordered.length) % ordered.length)}
          onNext={() => setLightboxIdx((i) => (i! + 1) % ordered.length)}
        />
      )}
    </>
  )
}
