'use client'

import { motion, useReducedMotion } from 'motion/react'
import { LazyVideo } from '@/components/ui/lazy-video'
import { Print } from '@/components/ui/print'
import { cldPoster, cldVideo } from '@/lib/cloudinary'

const EASE = [0.22, 1, 0.36, 1] as const

type CinematicClipProps = {
  src: string
  poster?: string
  caption?: string
  /** Sizing / aspect / grid placement for the tile. */
  className?: string
  /** Place on the page, which picks the angle it lands at. */
  index?: number
  /** Largest width the tile is actually rendered at, doubled for retina.
   *  Cloudinary transcodes to this rather than shipping the master. */
  width?: number
}

/**
 * A looping clip that lands once as it enters. Deliberately nothing here is
 * scroll-linked: every per-frame measurement on the home page was a per-frame
 * layout read, and a column of them is what made scrolling stutter.
 */
export function CinematicClip({
  src,
  poster,
  caption,
  className = '',
  index = 0,
  width = 720,
}: CinematicClipProps) {
  const reduce = useReducedMotion()

  return (
    <figure className={`relative m-0 ${className}`}>
      <Print index={index} className="h-full w-full rounded-2xl">
        <motion.div
          transition={{ duration: 0.9, ease: EASE }}
          whileHover={reduce ? {} : { scale: 1.025, rotate: -0.4 }}
          className="group relative h-full w-full overflow-hidden rounded-2xl shadow-[0_1px_2px_rgba(40,35,28,0.06),0_18px_40px_-24px_rgba(40,35,28,0.5)] ring-1 ring-ink/5"
        >
          <LazyVideo
            src={cldVideo(src, { width })}
            poster={poster ?? cldPoster(src, { width: 640 })}
            stillOnMobile
            className="absolute inset-0 h-full w-full scale-105 rounded-2xl object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-100"
          />
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
        </motion.div>
      </Print>

      {caption && (
        <figcaption className="field-note mt-3 text-ink-faint">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
