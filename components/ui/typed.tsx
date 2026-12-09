import type { CSSProperties } from 'react'

/**
 * Text that types itself out behind a tall caret, one letter at a time. The
 * motion is plain CSS (`.typed` in globals.css), so it can run before the page
 * has hydrated. Screen readers get the line in one piece.
 */
export function Typed({ text, play = true }: { text: string; play?: boolean }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className={play ? 'typed play' : 'typed'}>
        {[...text].map((char, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties}>
            {char}
          </span>
        ))}
      </span>
    </>
  )
}
