'use client'

import { useEffect, useRef, type RefObject } from 'react'

/**
 * What a lightbox needs while it's open: the page behind can't scroll, be
 * tabbed into or be read out, the given keys work, and focus goes back to
 * whatever opened it. Render the lightbox straight into <body> (createPortal),
 * or it gets switched off along with the rest of the page.
 */
export function useModal(
  ref: RefObject<HTMLElement | null>,
  keys: Record<string, () => void>
) {
  const latest = useRef(keys)
  useEffect(() => {
    latest.current = keys
  })

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    const root = document.documentElement
    const prevOverflow = root.style.overflow
    const opener = document.activeElement as HTMLElement | null
    // the route announcer stays readable, or a page change behind the dialog
  // never gets read out
  const behind = [...document.body.children].filter(
    (el) => el !== dialog && el.localName !== 'next-route-announcer'
  )

    // Locked on <html>, not <body>: html already sets overflow-x, so the
    // browser takes the page's scrolling from there and ignores a lock on body.
    root.style.overflow = 'hidden'
    behind.forEach((el) => el.setAttribute('inert', ''))
    dialog.focus()

    const onKey = (e: KeyboardEvent) => latest.current[e.key]?.()
    document.addEventListener('keydown', onKey)

    return () => {
      root.style.overflow = prevOverflow
      behind.forEach((el) => el.removeAttribute('inert'))
      document.removeEventListener('keydown', onKey)
      opener?.focus({ preventScroll: true })
    }
  }, [ref])
}
