'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useSplashGone } from '@/components/ui/loader'

const EASE = [0.22, 1, 0.36, 1] as const

// The angle each print starts at, picked by its place in the list. Bigger
// numbers make a wilder landing.
const TILTS = [-5, 4, 5, -3, -6, 3, -4]

type PrintProps = {
  children: ReactNode
  /** Place in its list, which picks the tilt. */
  index?: number
  /** Layout for the wrapper. Give it the child's rounding so the shadow matches. */
  className?: string
}

/**
 * Sets its child down like a print on a table: tilted, lifted and throwing a
 * long shadow, then flat. It plays once, the first time it scrolls into view,
 * and it starts later the further right it sits, so a row lands left to
 * right. The child keeps its own hover.
 */
export function Print({ children, index = 0, className = '' }: PrintProps) {
  const reduce = useReducedMotion()
  const ready = useSplashGone()
  const ref = useRef<HTMLDivElement>(null)
  const [landing, setLanding] = useState<{ tilt: number; delay: number } | null>(
    null
  )

  useEffect(() => {
    const el = ref.current
    if (!el || !ready || reduce || landing) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const { left, width } = entry.boundingClientRect
        setLanding({
          // big things tilt less, or a wide clip swings its corners off the page
          tilt: TILTS[index % TILTS.length] * Math.min(1, 320 / width),
          delay: Math.max(0, left / window.innerWidth) * 0.3,
        })
      },
      { rootMargin: '0px 0px -60px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ready, reduce, landing, index])

  const timing = { duration: 0.75, ease: EASE, delay: landing?.delay ?? 0 }

  return (
    <motion.div
      ref={ref}
      className={`relative ${className}`}
      initial={{ opacity: 0 }}
      animate={
        reduce
          ? { opacity: 1 }
          : landing
            ? {
                opacity: 1,
                y: [24, 0],
                rotate: [landing.tilt, 0],
                scale: [1.07, 1],
              }
            : undefined
      }
      transition={
        reduce ? { duration: 0 } : { ...timing, opacity: { ...timing, duration: 0.4 } }
      }
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_24px_34px_-14px_rgba(40,35,28,0.55)]"
        initial={{ opacity: 0 }}
        animate={landing ? { opacity: [1, 0] } : undefined}
        transition={timing}
      />
      {children}
    </motion.div>
  )
}
