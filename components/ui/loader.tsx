'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

const EASE = [0.22, 1, 0.36, 1] as const

const HOLD = 250 // let the name sit for a beat before it goes
const MAX = 1200 // never hold the page hostage to a slow asset

// Whether the splash has lifted. The hero line and the prints wait for this so
// they don't play underneath it.
let gone = false
const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export function useSplashGone() {
  return useSyncExternalStore(subscribe, () => gone, () => false)
}

/** A brief on-brand splash over the first paint, then it dissolves. It waits on
 *  the document, not on `load` — that fires only once every video has buffered,
 *  which meant sitting on a blank screen for the sake of a splash. */
export function Loader() {
  const reduce = useReducedMotion()
  const [done, setDone] = useState(false)
  const name = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let hold: ReturnType<typeof setTimeout>

    // The name fades in with CSS from the first paint, so by now it can
    // already be finished. Wait for it and for the document, whichever is later.
    const shown = name.current?.getAnimations?.()[0]?.finished.catch(() => {})
    const parsed = new Promise((resolve) => {
      if (document.readyState !== 'loading') resolve(null)
      else document.addEventListener('DOMContentLoaded', resolve, { once: true })
    })
    Promise.all([shown, parsed]).then(() => {
      hold = setTimeout(() => setDone(true), HOLD)
    })

    const cap = setTimeout(() => setDone(true), MAX)

    return () => {
      clearTimeout(hold)
      clearTimeout(cap)
    }
  }, [])

  // Lock the page while the splash is up so nothing scrolls behind it.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('is-loading', !done)
    return () => root.classList.remove('is-loading')
  }, [done])

  useEffect(() => {
    if (!done) return
    gone = true
    listeners.forEach((listener) => listener())
  }, [done])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          aria-hidden
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
          className="fixed inset-0 z-[100] flex animate-[splash-out_0.6s_ease_4s_forwards] items-center justify-center bg-parchment"
        >
          <span
            ref={name}
            className="animate-[fade-in_0.6s_ease_0.15s_both] font-serif text-2xl italic text-ink"
          >
            Mackenzie Dy
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
