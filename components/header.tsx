'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLenis } from 'lenis/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'
import { useModal } from '@/lib/use-modal'

const NAV_LINKS = [
  { href: '/blog', label: 'Writings', cloth: '#1f3a52' },
  { href: '/gallery', label: 'Photographs', cloth: '#304928' },
  { href: '/videos', label: 'Videos', cloth: '#94492e' },
  { href: '/projects', label: 'Projects', cloth: '#3f5357' },
]

const EASE = [0.22, 1, 0.36, 1] as const

type Menu = Record<string, { count: string; image?: string }>

// Cut the page down to what's on screen before it shrinks, so the card shows
// what you were looking at and nothing jumps when it grows back.
function pinPage(page: HTMLElement) {
  const top = window.scrollY
  const bottom = Math.max(0, page.offsetHeight - top - window.innerHeight)
  page.style.setProperty('--drop-top', `${top}px`)
  page.style.setProperty('--drop-bottom', `${bottom}px`)
  page.style.setProperty('--drop-origin', `${top + window.innerHeight / 2}px`)
}

export function Header({ menu }: { menu: Menu }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const lenis = useLenis()

  // a post or a series still counts as being in its section
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  useEffect(() => setMounted(true), [])

  const openMenu = () => {
    const page = document.getElementById('page')
    if (!page) return
    // stop any smooth scroll still gliding, or the page keeps moving under the cut
    lenis?.reset()
    pinPage(page)
    document.documentElement.classList.add('drop-clip')
    // a frame later, so the clip is in place before the shrink starts
    requestAnimationFrame(() =>
      document.documentElement.classList.add('drop-open')
    )
    setOpen(true)
  }

  const close = useCallback(() => {
    const root = document.documentElement
    const page = document.getElementById('page')
    root.classList.remove('drop-open')
    setOpen(false)
    if (!page) return

    let timer = 0
    const onEnd = (e: TransitionEvent) => {
      if (e.target === page && e.propertyName === 'transform') unclip()
    }
    const unclip = () => {
      page.removeEventListener('transitionend', onEnd)
      clearTimeout(timer)
      if (!root.classList.contains('drop-open')) root.classList.remove('drop-clip')
    }
    page.addEventListener('transitionend', onEnd)
    timer = window.setTimeout(unclip, 700)
  }, [])

  // A card was tapped. The new page starts at its top, so the card is re-cut
  // there (with no transition) before it grows back.
  useEffect(() => {
    const root = document.documentElement
    const page = document.getElementById('page')
    if (!page || !root.classList.contains('drop-open')) return
    window.scrollTo(0, 0)
    root.classList.add('drop-instant')
    pinPage(page)
    void page.offsetHeight
    root.classList.remove('drop-instant')
    close()
  }, [pathname, close])

  // The bar is solid rather than a frosted translucent one: `backdrop-filter`
  // makes the browser re-composite the strip on every scrolled frame.
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/60 bg-white">
      <div className="mx-auto max-w-screen-xl px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-3 leading-tight">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/fwog_scaled_100x.gif"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-9 w-auto shrink-0 opacity-60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:opacity-100 sm:h-10"
            />
            <span className="flex flex-col">
              <span className="font-serif text-lg font-semibold tracking-tight text-ink">
                Mackenzie Dy
              </span>
              <span className="field-note mt-0.5">
                a window into my mindspace
              </span>
            </span>
          </Link>

          <button
            type="button"
            // on a phone the word would push the tagline onto two lines, so it's the icon alone there
            onClick={openMenu}
            aria-expanded={open}
            aria-haspopup="dialog"
            className="field-note -mr-2 flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 px-1 text-ink-muted transition-colors hover:text-ink sm:-mr-1 sm:h-auto sm:min-w-0 sm:py-2"
          >
            <span className="sr-only sm:not-sr-only">Menu</span>
            <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden>
              <rect width="5" height="5" rx="1" />
              <rect x="7" width="5" height="5" rx="1" />
              <rect y="7" width="5" height="5" rx="1" />
              <rect x="7" y="7" width="5" height="5" rx="1" />
            </svg>
          </button>
        </div>
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <MenuCards menu={menu} pathname={pathname} isActive={isActive} close={close} />
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  )
}

const CARD: Variants = {
  hidden: { opacity: 0, y: -60 },
  shown: { opacity: 1, y: 0 },
}

/**
 * The four sections as tall cards above the shrunk page, Writings first. Each
 * one shows its count and a picture from that tab.
 */
function MenuCards({
  menu,
  pathname,
  isActive,
  close,
}: {
  menu: Menu
  pathname: string
  isActive: (href: string) => boolean
  close: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  useModal(ref, { Escape: close })

  const timing = reduce ? { duration: 0 } : { duration: 0.5, ease: EASE }

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
      className="fixed inset-0 z-50 outline-none"
      initial="hidden"
      animate="shown"
      exit="hidden"
      variants={{
        hidden: { transition: { staggerChildren: reduce ? 0 : 0.04, staggerDirection: -1 } },
        shown: { transition: { staggerChildren: reduce ? 0 : 0.07 } },
      }}
    >
      <button
        type="button"
        onClick={close}
        className="field-note absolute right-4 top-5 z-10 p-1 text-ink-muted transition-colors hover:text-ink sm:right-8 sm:top-7"
      >
        Close <span aria-hidden>&times;</span>
      </button>

      <div className="absolute inset-x-4 top-[58px] grid grid-cols-4 gap-2 sm:inset-x-0 sm:top-20 sm:mx-auto sm:max-w-[980px] sm:gap-5 sm:px-6">
        {NAV_LINKS.map(({ href, label, cloth }, i) => {
          const card = menu[href]
          return (
            <motion.div key={href} variants={CARD} transition={timing}>
              <Link
                href={href}
                // already here, so there's no route change to close the menu for us
                onClick={(e) => {
                  if (pathname === href) {
                    e.preventDefault()
                    close()
                  }
                }}
                className={`relative flex h-[40vh] flex-col overflow-hidden rounded-md text-parchment shadow-[0_18px_26px_-18px_rgba(40,35,28,0.55)] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ink sm:h-[52vh] ${
                  isActive(href) ? 'ring-2 ring-moss-500 ring-offset-2 ring-offset-stone-100' : ''
                }`}
                style={{ backgroundColor: cloth }}
              >
                <span className="relative flex-1">
                  <span className="field-note absolute left-2.5 top-2.5 text-[9px] text-parchment">
                    0{i + 1}
                  </span>
                  <span className="absolute bottom-3 right-2 rotate-180 font-serif text-[21px] font-medium leading-none [writing-mode:vertical-rl] sm:right-3 sm:text-[length:min(34px,4.8vh)]">
                    {label}
                  </span>
                  {card && (
                    <span className="field-note absolute bottom-3 left-2.5 w-8 text-[7px] leading-normal text-parchment sm:text-[9px]">
                      {card.count}
                    </span>
                  )}
                </span>
                {card?.image && (
                  <span className="relative h-[36%]">
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 230px, 25vw"
                      unoptimized={card.image.startsWith('http')}
                      className="object-cover"
                    />
                  </span>
                )}
              </Link>
            </motion.div>
          )
        })}
      </div>

      <button
        type="button"
        aria-label="Back to the page"
        onClick={close}
        className="absolute inset-x-0 bottom-0 h-[40vh] sm:h-[25vh]"
      />
    </motion.div>
  )
}
