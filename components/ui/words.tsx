'use client'

import { Fragment, useRef, type CSSProperties } from 'react'
import { useInView } from 'motion/react'
import { useSplashGone } from '@/components/ui/loader'

/**
 * A line that arrives word by word, left to right, grey into ink, the first
 * time it's on screen. The look is `.words` in globals.css.
 */
export function Words({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const ready = useSplashGone()
  const words = text.split(' ')

  return (
    <span ref={ref} className={inView && ready ? 'words in' : 'words'}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span style={{ '--i': i } as CSSProperties}>{word}</span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </span>
  )
}
